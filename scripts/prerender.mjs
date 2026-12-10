/**
 * Post-build prerender (SSG) for the COR-SYS site.
 *
 * Vite ships a client-only SPA: crawlers and social scrapers that don't run JS
 * see an empty #root, and secondary routes have no per-page <title>/meta. This
 * script boots the real built app in headless Chromium (so there are no SSR
 * safety concerns), lets React + useDocumentMeta render each route, and writes
 * the fully-rendered HTML — content + baked meta — to dist/<route>/index.html.
 *
 * Base-aware: it reads VITE_BASE_PATH (the same base vite built with) so asset
 * URLs resolve at ANY route depth on the actual deploy target — critical for a
 * GitHub Pages project subpath (/groundstate-protocol/), where root-absolute
 * "/assets/..." would 404. Vite already emits base-prefixed absolute asset URLs
 * (e.g. "/groundstate-protocol/assets/..."), so nothing is rewritten here; the
 * local capture server just strips the base prefix when resolving files.
 *
 * Run: node scripts/prerender.mjs   (set PW_CHROMIUM to a browser path if the
 * default Playwright download isn't present, e.g. in this sandbox).
 */
import { createServer } from "node:http";
import { readFileSync, existsSync, statSync, mkdirSync, writeFileSync } from "node:fs";
import { join, extname, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { prerenderRoutes, buildSitemap, loadSitePages, llmsPages, pageSummary, buildLlmsTxt } from "./sitePages.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");

// Every listed page in src/data/sitePages.json, plus one page per article in
// the folders it names (content/insights, content/en/insights).
const ROUTES = prerenderRoutes(ROOT);

// The deploy base (must match the base vite built with). "/" (root) → no prefix;
// "/groundstate-protocol/" (Pages project site) → "/groundstate-protocol".
const RAW_BASE = process.env.VITE_BASE_PATH || "/";
const BASE = RAW_BASE === "/" ? "" : "/" + RAW_BASE.replace(/^\/+|\/+$/g, "");

// The landing page gets its stylesheet inline, 2026-12-06. As a <link> it was
// the one request Lighthouse found blocking the first paint (15.7 kB, an
// estimated 450 ms on its slow-mobile profile): the browser could not paint the
// prerendered HTML it already had until a second round trip fetched the sheet.
// Only "/" is inlined. It is where nearly every visit starts, and the app is a
// SPA, so a visitor who goes on from there never requests the sheet. Other
// routes keep the link, and with it the browser cache across first visits.
// The <style> keeps the file name in data-href so check-budget still weighs
// the sheet against the css and initial ceilings, instead of reporting a
// 15 kB drop that no visitor gets. The file stays in dist for the other routes.
function inlineMainStylesheet(html) {
  const link = html.match(/<link rel="stylesheet"[^>]*href="([^"]*assets\/(index-[\w-]+\.css))"[^>]*>/);
  if (!link) {
    throw new Error("prerender: no main stylesheet <link> on / to inline");
  }
  const [tag, href, file] = link;
  // A relative-base build writes font URLs relative to assets/ ("../fonts/").
  // From a page at the mount root they must be "./fonts/". An absolute-base
  // build writes "/fonts/..." and is left alone.
  const css = readFileSync(join(DIST, "assets", file), "utf8")
    .replace(/url\(\.\.\//g, "url(./")
    .replace(/<\/style/gi, "<\\/style");
  return html.replace(tag, () => `<style data-href="${href}">${css}</style>`);
}

// Nodes of the landing page's @graph that hold on every route. The rest
// (Service with its offers, Review, VideoObject, FAQPage) describe content only
// the landing page renders.
const SITE_WIDE_TYPES = new Set(["WebSite", "Person"]);

/** Trims the landing page's JSON-LD block down to its site-wide nodes. */
function scopeLandingJsonLd(html) {
  return html.replace(
    /(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g,
    (whole, open, body, close) => {
      let data;
      try {
        data = JSON.parse(body);
      } catch {
        return whole;
      }
      const graph = data["@graph"];
      // Identified by content, not position: the article and /about blocks
      // rendered by React carry no Service node and pass through untouched.
      if (!Array.isArray(graph) || !graph.some((n) => n["@type"] === "Service")) {
        return whole;
      }
      data["@graph"] = graph.filter((n) => SITE_WIDE_TYPES.has(n["@type"]));
      return open + JSON.stringify(data) + close;
    },
  );
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".webmanifest": "application/manifest+json",
  ".mp4": "video/mp4",
  ".vtt": "text/vtt",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
};

if (!existsSync(join(DIST, "index.html"))) {
  console.error("prerender: dist/index.html not found — run `vite build` first.");
  process.exit(1);
}

// index.html already carries correct (base-prefixed) asset URLs from vite — no
// rewriting. Served as the SPA fallback for every non-file route.
const fallbackHtml = readFileSync(join(DIST, "index.html"), "utf8");

const server = createServer((req, res) => {
  let urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
  // Strip the deploy base prefix so "/groundstate-protocol/assets/x" → dist/assets/x.
  if (BASE && (urlPath === BASE || urlPath.startsWith(BASE + "/"))) {
    urlPath = urlPath.slice(BASE.length) || "/";
  }
  const filePath = join(DIST, urlPath);
  // A relative-base build (`base: "./"`, the local default) emits asset URLs
  // like "./assets/index.js". A browser on a nested route such as
  // /insights/<slug> resolves those against the route, asking for
  // "/insights/<slug>/assets/index.js". Left alone, that misses, the SPA
  // fallback answers with HTML, the module script is rejected on its MIME type,
  // React never mounts, and the capture waits out a #root that never fills.
  //
  // Redirect rather than serve the file from the nested path. App.tsx derives
  // the router basename from `import.meta.url`, so a bundle served at
  // /insights/<slug>/assets/index.js yields the basename
  // "/insights/<slug>/" and the router matches nothing, rendering NotFound into
  // an otherwise healthy-looking page. Bouncing to the canonical URL keeps
  // import.meta.url correct and the basename "/".
  if (!existsSync(filePath)) {
    const assetIdx = urlPath.lastIndexOf("/assets/");
    if (assetIdx > 0 && existsSync(join(DIST, urlPath.slice(assetIdx)))) {
      res.statusCode = 302;
      res.setHeader("Location", BASE + urlPath.slice(assetIdx));
      res.end();
      return;
    }
  }
  if (urlPath !== "/" && existsSync(filePath) && statSync(filePath).isFile()) {
    res.setHeader("Content-Type", MIME[extname(filePath)] || "application/octet-stream");
    res.end(readFileSync(filePath));
    return;
  }
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.end(fallbackHtml); // SPA fallback for every route
});

await new Promise((r) => server.listen(0, "127.0.0.1", r));
const { port } = server.address();

const browser = await chromium.launch({
  executablePath: process.env.PW_CHROMIUM || undefined,
});

const pages = {};
for (const route of ROUTES) {
  const page = await browser.newPage();
  // Tell the app it's being prerendered (skips WebGL, keeps the static fallback).
  await page.addInitScript(() => {
    window.__PRERENDER__ = true;
  });
  const navPath = route === "/" ? BASE + "/" : BASE + route;
  await page.goto(`http://127.0.0.1:${port}${navPath}`, { waitUntil: "networkidle" });
  // waitForFunction is (fn, arg, options): the timeout was being passed in the
  // arg position, so it silently ran at the 30s default.
  await page.waitForFunction(
    () => {
      const root = document.getElementById("root");
      return root && root.children.length > 0;
    },
    undefined,
    { timeout: 15000 },
  );
  await page.waitForTimeout(300);
  // Separate adjacent text nodes with an empty comment, the way ReactDOMServer
  // does (`<!-- -->`). React renders `ו-{count}` as two text nodes; serialised
  // with outerHTML they come back from the parser as one, and hydrateRoot
  // (main.tsx, landing page) fails on the first such node with error #418 and
  // re-renders the whole root from scratch, which is the cost hydration was
  // meant to remove. Hydration skips plain comments, so the markers are inert.
  await page.evaluate(() => {
    const root = document.getElementById("root");
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const texts = [];
    while (walker.nextNode()) texts.push(walker.currentNode);
    for (const t of texts) {
      if (t.nextSibling && t.nextSibling.nodeType === Node.TEXT_NODE) {
        t.after(document.createComment(" "));
      }
    }
  });
  let html = "<!DOCTYPE html>\n" + (await page.evaluate(() => document.documentElement.outerHTML));
  // The async-fonts pattern (media="print" onload="this.media='all'") has
  // already fired by capture time, so the snapshot carries media="all" — which
  // would ship a render-BLOCKING stylesheet. Restore the deferred form.
  html = html.replace(
    /(<link[^>]*fonts\.googleapis\.com[^>]*)media="all"/g,
    '$1media="print"'
  );
  // Same class of fix as the one above. Vite's module loader injects
  // <link rel="modulepreload"> at runtime for each lazy chunk it pulls, and
  // outerHTML serialises those into the snapshot.
  //
  // Whether that is harmless depends on the base, which is why it went unseen:
  //   - Absolute base (VITE_BASE_PATH set, what deploy.yml currently uses):
  //     the injected href is root-relative, "/groundstate-protocol/assets/...",
  //     and resolves correctly. The published site is fine today.
  //   - Relative base ("./", vite.config.ts's documented default for builds
  //     with no VITE_BASE_PATH): there is no root to be relative to, so the
  //     loader resolves against the page origin, which here is this script's
  //     throwaway capture server. Every route then carries preloads pointing at
  //     http://127.0.0.1:<ephemeral-port>/assets/... — a host no visitor has,
  //     over http from an https page, so browsers block them as mixed content.
  //
  // That second mode is the one vite.config.ts recommends ("the same artifact
  // works whether it is served from a sub-path or a root"), and deploy.yml's
  // header points at it for the apex-domain move. So this is a trap laid on the
  // documented migration path rather than a defect in what is live now.
  //
  // Stripped rather than rewritten to a relative path. The build did not emit
  // these; they are an artifact of having hydrated before the snapshot, and
  // keeping them would front-load below-fold chunks (StageRecommenderSection and
  // framer-motion, ~48 kB gzip on "/") into a high-priority fetch competing with
  // the LCP image. The goal is the document the build produced, not the DOM the
  // crawl left behind.
  html = html.replace(
    new RegExp(
      `<link[^>]*rel="modulepreload"[^>]*href="http://127\\.0\\.0\\.1:${port}/[^"]*"[^>]*>`,
      "g"
    ),
    ""
  );
  // A lazy page that imports its own CSS file (/bidul, /en/bidul) gets the same
  // treatment from the loader: a <link rel="stylesheet"> injected at runtime, serialised
  // with the capture server's origin when the base is relative. This one is
  // kept, not stripped: the prerendered markup of that page needs the sheet for
  // its first paint, before the chunk that would inject it again has loaded.
  // Re-pointed to "./assets/...", which the depth rewrite below then carries to
  // the route's own level. Absolute-base builds emit a root-relative href and
  // are untouched.
  html = html.replace(
    new RegExp(
      `(<link[^>]*rel="stylesheet"[^>]*href=")http://127\\.0\\.0\\.1:${port}/`,
      "g"
    ),
    "$1./"
  );
  // index.html carries the landing page's JSON-LD (offers, reviews, video, FAQ),
  // so every captured route inherited it, /privacy included. Google treats
  // markup that describes something the page does not show as a guideline
  // breach. Off the landing page, keep only the site-wide nodes that articles
  // and /about point at by @id.
  if (route !== "/") html = scopeLandingJsonLd(html);
  pages[route] = html;
  await page.close();
  console.log(`prerender: captured ${route} (${(html.length / 1024).toFixed(1)} kB)`);
}

await browser.close();
await new Promise((r) => server.close(r));

for (const [route, html] of Object.entries(pages)) {
  const outPath =
    route === "/" ? join(DIST, "index.html") : join(DIST, route, "index.html");
  mkdirSync(dirname(outPath), { recursive: true });

  // With a relative base, a page written to dist/insights/<slug>/index.html
  // still carries "./assets/...", which a host resolves against that directory
  // and 404s. Re-point relative URLs by the route's depth so the promise the
  // relative base makes (one artifact, any mount path) also holds for the
  // prerendered nested pages. Absolute-base builds already carry full paths and
  // are left alone.
  let out = html;
  if (!BASE && route !== "/") {
    const depth = route.split("/").filter(Boolean).length;
    const prefix = "../".repeat(depth);
    out = out.replace(
      /(\s(?:src|href)=")\.\//g,
      (_m, attr) => `${attr}${prefix}`,
    );
  }

  if (route === "/") out = inlineMainStylesheet(out);

  writeFileSync(outPath, out);
  console.log(`prerender: wrote ${outPath.replace(DIST, "dist")}`);
}

// The sitemap comes from the same list, so a page cannot be prerendered and
// missing from it, or the other way round. It replaces public/sitemap.xml.
writeFileSync(join(DIST, "sitemap.xml"), buildSitemap(ROOT));
console.log("prerender: wrote dist/sitemap.xml");

// llms.txt from the same list and the pages just captured (11.12): the
// hand-written head in public/llms.txt, then every page by its own title and
// description. It replaces the copy vite put in dist.
const summaries = Object.fromEntries(Object.entries(pages).map(([route, html]) => [route, pageSummary(html)]));
const llmsHead = readFileSync(join(ROOT, "public", "llms.txt"), "utf8");
writeFileSync(join(DIST, "llms.txt"), buildLlmsTxt(llmsHead, llmsPages(ROOT), summaries, loadSitePages(ROOT).site));
console.log("prerender: wrote dist/llms.txt");

console.log(`prerender: done (${ROUTES.length} routes, base "${BASE || "/"}").`);
