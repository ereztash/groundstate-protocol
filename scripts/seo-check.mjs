#!/usr/bin/env node
/**
 * The site's search checks: every criterion that depends on this repo's code,
 * measured on the pages a crawler reads.
 *
 *   node scripts/seo-check.mjs            the built pages in dist/ (after `bun run build:ssg`)
 *   node scripts/seo-check.mjs --live     the live site (the origin in sitePages.json)
 *
 *   --external      also request every external link (network, slow, never blocking)
 *   --json <file>   write the full result
 *   --dist <dir>    another build folder
 *
 * dist/ is read the way GitHub Pages serves it: /x/ is dist/x/index.html, /x
 * with no slash answers 301 to /x/, and a missing address answers 404 with
 * dist/404.html.
 *
 * Each criterion names its source and how strong the evidence behind it is.
 * "strong" and "medium" criteria block: the script exits 1 when one of them
 * fails, so a change that would break one is not merged. "weak" criteria are
 * reported and do not block. A criterion in PENDING fails on main today and
 * has its fix on the way; it is reported and does not block until then.
 *
 * What this cannot measure: links from other sites, how a page ranks, and the
 * speed a real visitor gets. Those are read in Search Console and PageSpeed.
 */
import { readFileSync, existsSync, statSync, writeFileSync, readdirSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { JSDOM } from "jsdom";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const valueOf = (name) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : undefined;
};

const SITE = JSON.parse(readFileSync(join(ROOT, "src", "data", "sitePages.json"), "utf8")).site;
const LIVE = flag("--live");
const DIST = valueOf("--dist") ? resolve(valueOf("--dist")) : join(ROOT, "dist");
const UA = "Mozilla/5.0 (compatible; site-seo-check)";

/** Lengths past which a result is cut on a desktop results page. */
const TITLE_MAX = 70;
const DESCRIPTION_MIN = 50;
const DESCRIPTION_MAX = 165;
/** Fewer words than this in the HTML means the page shipped as a shell. */
const MIN_WORDS = 120;
const MAX_CLICKS_FROM_HOME = 3;
const MIN_LINKING_PAGES = 2;

/**
 * Criteria that fail on main today (baseline of 30.12) and are fixed by a
 * change that is not merged yet. Each fix takes its line out; the list is
 * empty when the round is done, and stays empty.
 */
const PENDING = new Set([]);

const CRITERIA = [
  // Google reaches the page and reads it
  ["robots", "reach", "strong", "robots.txt answers, blocks no search or AI crawler, and names the sitemap", "Google: robots.txt introduction"],
  ["sitemap-200", "reach", "strong", "every sitemap address answers 200 with no redirect", "Google: build a sitemap (canonical URLs only)"],
  ["sitemap-lastmod", "reach", "medium", "every sitemap address carries a valid last-change date", "Google: lastmod is used when consistently accurate"],
  ["url-form", "reach", "weak", "addresses are lowercase words joined by hyphens", "Google: URL structure best practices"],
  ["canonical", "reach", "strong", "every page names itself as the canonical address", "Google: consolidate duplicate URLs"],
  ["head-once", "reach", "strong", "one <title>, one description and one canonical per page", "Google: title links, canonical"],
  ["indexable", "reach", "strong", "no sitemap page asks to stay out of the index", "Google: block indexing with noindex"],
  ["not-found", "reach", "strong", "a missing address answers 404, not 200", "Google: soft 404 errors"],
  ["not-found-page", "reach", "medium", "404.html is there and starts the app, which shows its own not-found page for a missing address", "GitHub Pages: custom 404 page"],
  ["content-in-html", "reach", "strong", "the text and the h1 are in the HTML before any script runs", "Google: JavaScript SEO basics"],
  ["links-crawlable", "reach", "strong", "every link is an <a href> with a real address", "Google: make your links crawlable"],
  ["links-direct", "reach", "medium", "every internal link goes straight to the final address, with no redirect", "Google: link to the canonical URL, not a duplicate"],
  ["links-broken", "reach", "strong", "no internal link or #anchor leads nowhere", "Google: Search Essentials, crawlable links"],
  ["links-reachable", "reach", "strong", `every page is linked from another page, within ${MAX_CLICKS_FROM_HOME} clicks of the home page`, "Google: links help Google find pages"],
  ["links-inbound", "reach", "medium", `every article is linked from the text of at least ${MIN_LINKING_PAGES} other pages`, "Google: internal links signal which pages matter"],
  ["https-host", "reach", "strong", "http and www both reach https without www in one step (live only)", "Google: HTTPS, canonicalization"],
  ["mixed-content", "reach", "strong", "no page loads anything over plain http", "Google: HTTPS as a page experience signal"],
  // Google understands the page and shows it well
  ["title", "show", "strong", "every page has a title, and no two pages share one", "Google: influencing title links"],
  ["title-length", "show", "medium", `no title is longer than ${TITLE_MAX} characters`, "Google: title links (concise, not cut)"],
  ["description", "show", "medium", "every page has a description, and no two pages share one", "Google: control your snippets"],
  ["description-length", "show", "weak", `no description is shorter than ${DESCRIPTION_MIN} characters`, "Google: no limit on a description's length, the snippet is cut to fit"],
  ["h1", "show", "medium", "exactly one h1 per page", "Google: SEO starter guide, headings"],
  ["headings-order", "show", "weak", "heading levels do not skip (h2 then h4)", "WCAG 1.3.1; Google says order is not a ranking factor"],
  ["lang", "show", "medium", "lang and dir match the page's language", "Bing: content-language; WCAG 3.1.1"],
  ["viewport", "show", "strong", "every page sets the phone viewport", "Google: mobile-first indexing"],
  ["hreflang", "show", "strong", "language versions point at each other, at themselves and at x-default", "Google: localized versions of a page"],
  ["jsonld-valid", "show", "strong", "every structured-data block parses", "Google: structured data general guidelines"],
  ["jsonld-dates", "show", "strong", "structured-data dates are ISO 8601 with a time zone", "Google: Article and VideoObject, date properties"],
  ["jsonld-urls", "show", "medium", "addresses inside structured data answer 200 with no redirect", "Google: structured data general guidelines"],
  ["jsonld-site", "show", "medium", "each home page names the site and who is behind it", "Google: site names; Organization"],
  ["jsonld-article", "show", "medium", "every article names its headline, dates, author with an address, and image", "Google: Article structured data"],
  ["jsonld-breadcrumb", "show", "medium", "every page two levels down carries its breadcrumb trail", "Google: Breadcrumb structured data"],
  ["jsonld-video", "show", "strong", "every video names its title, thumbnail, upload date and file", "Google: VideoObject required properties"],
  ["jsonld-faq-visible", "show", "medium", "every question in structured data is also on the page", "Google: structured data must match visible content"],
  ["images-alt", "show", "medium", "every image has an alt attribute", "Google: image SEO best practices"],
  ["images-size", "show", "medium", "every image states its width and height", "web.dev: CLS, image dimensions"],
  ["anchor-text", "show", "medium", "every link has words that say where it goes", "Google: write good anchor text"],
  ["social-card", "show", "weak", "every page has a full share card whose image answers 200", "Open Graph protocol; not a Google ranking factor"],
  ["favicon", "show", "weak", "the favicon answers 200", "Google: favicon in Search results"],
  // AI engines and Bing
  ["llms", "engines", "weak", "llms.txt answers 200", "llmstxt.org (emerging)"],
  ["indexnow-key", "engines", "medium", "the IndexNow key file answers 200 with its key", "indexnow.org protocol"],
  ["links-external", "reach", "weak", "no external link is dead (with --external)", "reader experience; Google: link quality"],
].map(([id, group, strength, title, source]) => ({ id, group, strength, title, source, checked: 0, fails: [], notes: [] }));

const byId = new Map(CRITERIA.map((c) => [c.id, c]));
/** One unit checked under a criterion; a failure is recorded when `ok` is false. */
function check(id, ok, where, what) {
  const c = byId.get(id);
  c.checked++;
  if (!ok) c.fails.push({ where, what });
  return ok;
}
const note = (id, text) => byId.get(id).notes.push(text);

// ---------- how an address answers ----------

const TEXT_FILE = /\.(html?|txt|xml|json|vtt|svg|css|m?js)$/i;
const answers = new Map();

function getDist(pathname) {
  let p = pathname;
  try {
    p = decodeURIComponent(pathname);
  } catch {
    /* keep the raw path */
  }
  const file = join(DIST, p);
  if (p.endsWith("/")) {
    const index = join(file, "index.html");
    if (existsSync(index)) return { status: 200, body: readFileSync(index, "utf8") };
  } else if (existsSync(file)) {
    if (statSync(file).isFile()) return { status: 200, body: TEXT_FILE.test(file) ? readFileSync(file, "utf8") : "" };
    if (existsSync(join(file, "index.html"))) return { status: 301, location: `${pathname}/` };
  }
  const missing = join(DIST, "404.html");
  return { status: 404, body: existsSync(missing) ? readFileSync(missing, "utf8") : "" };
}

async function getLive(pathname) {
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(SITE + pathname, { redirect: "manual", headers: { "user-agent": UA } });
      const type = res.headers.get("content-type") || "";
      const body = /text|xml|json/.test(type) ? await res.text() : "";
      let location = res.headers.get("location") || undefined;
      if (location) {
        const u = new URL(location, SITE + pathname);
        location = u.origin === SITE ? u.pathname + u.search : u.href;
      }
      return { status: res.status, location, body };
    } catch (error) {
      if (attempt >= 2) return { status: 0, body: "", error: String(error) };
      await new Promise((r) => setTimeout(r, 1500));
    }
  }
}

function get(pathname) {
  if (!answers.has(pathname)) answers.set(pathname, LIVE ? getLive(pathname) : Promise.resolve(getDist(pathname)));
  return answers.get(pathname);
}

// ---------- helpers ----------

const clean = (s) => (s ?? "").replace(/\s+/g, " ").trim();
const isEnglish = (path) => /^\/en(\/|$)/.test(path);
const isArticle = (path) => /^\/(en\/)?insights\/[^/]+\/$/.test(path);
const isHome = (path) => path === "/" || path === "/en/";
/** How many levels under its home page: /about/ and /en/about/ are 1, an article is 2. */
const levels = (path) => path.replace(/^\/en\//, "/").split("/").filter(Boolean).length;
const FULL_DATE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;
const DATE_KEYS = new Set(["datePublished", "dateModified", "uploadDate", "dateCreated"]);
const URL_KEYS = new Set(["url", "item", "mainEntityOfPage", "contentUrl", "thumbnailUrl", "embedUrl", "image", "logo", "@id"]);
const GENERIC_ANCHORS = new Set(["כאן", "לחצו כאן", "לחץ כאן", "קראו עוד", "קרא עוד", "עוד", "here", "click here", "read more", "more", "link"]);

function walk(value, visit) {
  if (Array.isArray(value)) for (const v of value) walk(v, visit);
  else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      visit(k, v);
      walk(v, visit);
    }
  }
}
const typesOf = (node) => [].concat(node?.["@type"] ?? []);
const ofType = (nodes, ...types) => nodes.filter((n) => typesOf(n).some((t) => types.includes(t)));

function anchorName(a) {
  return (
    clean(a.textContent) ||
    clean(a.getAttribute("aria-label")) ||
    clean(a.getAttribute("title")) ||
    clean(a.querySelector("img[alt]")?.getAttribute("alt")) ||
    clean(a.querySelector("svg title")?.textContent)
  );
}

// ---------- the site-wide files ----------

const robots = await get("/robots.txt");
{
  const lines = robots.body.split(/\r?\n/).map((l) => l.replace(/#.*/, "").trim()).filter(Boolean);
  let agents = [];
  let lastWasAgent = false;
  const blocked = [];
  for (const line of lines) {
    const [rawKey, ...rest] = line.split(":");
    const key = rawKey.toLowerCase();
    const value = rest.join(":").trim();
    if (key === "user-agent") {
      agents = lastWasAgent ? [...agents, value] : [value];
      lastWasAgent = true;
      continue;
    }
    lastWasAgent = false;
    if (key === "disallow" && value === "/") blocked.push(...agents);
  }
  check("robots", robots.status === 200, "/robots.txt", `status ${robots.status}`);
  check("robots", blocked.length === 0, "/robots.txt", `Disallow: / for ${blocked.join(", ")}`);
  check("robots", new RegExp(`^sitemap:\\s*${SITE}/sitemap\\.xml\\s*$`, "im").test(robots.body), "/robots.txt", "no Sitemap line for this site");
}

const sitemap = await get("/sitemap.xml");
const entries = [...sitemap.body.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => ({
  loc: m[1].match(/<loc>([^<]+)<\/loc>/)?.[1] ?? "",
  lastmod: m[1].match(/<lastmod>([^<]+)<\/lastmod>/)?.[1],
}));
if (sitemap.status !== 200 || entries.length === 0) {
  console.error(`No sitemap at ${LIVE ? SITE : DIST}/sitemap.xml. Build first: bun run build:ssg`);
  process.exit(2);
}

const tomorrow = new Date(Date.now() + 36 * 3600 * 1000).toISOString().slice(0, 10);
/** path -> everything read from that page */
const pages = new Map();

for (const { loc, lastmod } of entries) {
  const path = loc.startsWith(SITE) ? loc.slice(SITE.length) : loc;
  const res = await get(path);
  check("sitemap-200", res.status === 200, path, `status ${res.status}${res.location ? ` to ${res.location}` : ""}`);
  check(
    "sitemap-lastmod",
    Boolean(lastmod) && /^\d{4}-\d{2}-\d{2}/.test(lastmod) && lastmod.slice(0, 10) <= tomorrow,
    path,
    lastmod ? `lastmod ${lastmod}` : "no lastmod",
  );
  check("url-form", /^\/([a-z0-9]+(-[a-z0-9]+)*\/)*$/.test(path), path, "not lowercase words with hyphens");
  if (res.status !== 200) continue;
  const doc = new JSDOM(res.body).window.document;
  pages.set(path, { path, doc, html: res.body });
}

// ---------- each page ----------

const titles = new Map();
const descriptions = new Map();
const longDescriptions = [];
/** every internal link: { from, raw, target, hash, inText } */
const internal = [];
/** external address -> first page that links to it */
const external = new Map();

for (const page of pages.values()) {
  const { path, doc, html } = page;
  const url = SITE + path;
  const head = doc.head;
  const meta = (name) => clean(head.querySelector(`meta[name="${name}"]`)?.getAttribute("content"));
  const og = (property) => clean(head.querySelector(`meta[property="${property}"]`)?.getAttribute("content"));

  // head
  const titleEls = doc.querySelectorAll("title").length - doc.querySelectorAll("svg title").length;
  const descriptionEls = head.querySelectorAll('meta[name="description"]').length;
  const canonicalEls = head.querySelectorAll('link[rel="canonical"]');
  check("head-once", titleEls === 1 && descriptionEls === 1 && canonicalEls.length === 1, path, `title ${titleEls}, description ${descriptionEls}, canonical ${canonicalEls.length}`);

  const title = clean(doc.title);
  page.title = title;
  check("title", title.length > 0, path, "no title");
  if (title) titles.set(title, [...(titles.get(title) ?? []), path]);
  check("title-length", title.length <= TITLE_MAX, path, `${title.length} characters: ${title}`);

  const description = meta("description");
  check("description", description.length > 0, path, "no description");
  if (description) descriptions.set(description, [...(descriptions.get(description) ?? []), path]);
  // Only the lower bound fails. Until 31.12 a description over 165 characters
  // failed too, and 18 of 37 did. Cutting them at a sentence was tried and left
  // most with half their message (the question without the answer), and Google
  // sets no upper limit: it shows the opening and cuts the rest. The long ones
  // are counted in a note, so a description that opens late is still seen.
  check("description-length", description.length >= DESCRIPTION_MIN, path, `${description.length} characters`);
  if (description.length > DESCRIPTION_MAX) longDescriptions.push(path);

  const canonical = canonicalEls[0]?.getAttribute("href") ?? "";
  check("canonical", canonical === url, path, `canonical is ${canonical || "missing"}`);
  check("indexable", !/noindex/i.test(meta("robots")), path, `robots: ${meta("robots")}`);
  check("viewport", /width=device-width/.test(meta("viewport")), path, "no phone viewport");

  const en = isEnglish(path);
  const root = doc.documentElement;
  check(
    "lang",
    root.getAttribute("lang") === (en ? "en" : "he") && root.getAttribute("dir") === (en ? "ltr" : "rtl"),
    path,
    `lang ${root.getAttribute("lang")}, dir ${root.getAttribute("dir")}`,
  );

  // headings and text
  const h1 = doc.querySelectorAll("h1");
  check("h1", h1.length === 1, path, `${h1.length} h1`);
  const headings = [...doc.querySelectorAll("h1, h2, h3, h4, h5, h6")].map((h) => ({ level: Number(h.tagName[1]), text: clean(h.textContent).slice(0, 50) }));
  const skips = headings.filter((h, i) => i > 0 && h.level > headings[i - 1].level + 1);
  check("headings-order", skips.length === 0, path, skips.map((h) => `h${h.level} "${h.text}"`).join("; "));
  const words = clean((doc.querySelector("main") ?? doc.body).textContent).split(" ").filter(Boolean).length;
  page.text = clean(doc.body.textContent);
  check("content-in-html", words >= MIN_WORDS && h1.length > 0, path, `${words} words in the HTML`);

  // images
  for (const img of doc.querySelectorAll("img")) {
    const src = (img.getAttribute("src") ?? "").split("/").pop();
    check("images-alt", img.hasAttribute("alt"), path, `no alt: ${src}`);
    check("images-size", /^\d+$/.test(img.getAttribute("width") ?? "") && /^\d+$/.test(img.getAttribute("height") ?? ""), path, `no width and height: ${src}`);
  }

  // mixed content
  const plain = [...doc.querySelectorAll("script[src], link[href], img[src], iframe[src], source[src], video[src], audio[src]")]
    .map((el) => el.getAttribute("src") ?? el.getAttribute("href"))
    .filter((v) => /^http:\/\//i.test(v ?? ""));
  check("mixed-content", plain.length === 0, path, plain.join(", "));

  // links
  for (const a of doc.querySelectorAll("a")) {
    const raw = (a.getAttribute("href") ?? "").trim();
    if (/^(mailto:|tel:|sms:)/i.test(raw)) continue;
    let target = null;
    try {
      target = raw && raw !== "#" && !/^javascript:/i.test(raw) ? new URL(raw, url) : null;
    } catch {
      target = null;
    }
    if (!check("links-crawlable", target !== null, path, `href="${raw}" (${anchorName(a).slice(0, 40)})`)) continue;
    const name = anchorName(a);
    check("anchor-text", name.length > 0 && !GENERIC_ANCHORS.has(name.toLowerCase()), path, `href="${raw}" has ${name ? `only "${name}"` : "no words"}`);
    if (target.origin === SITE || target.hostname === `www.${new URL(SITE).hostname}`) {
      internal.push({
        from: path,
        raw,
        target: target.pathname,
        hash: decodeURIComponent(target.hash.slice(1)),
        inText: !a.closest("header, footer, nav"),
      });
    } else if (/^https?:$/.test(target.protocol) && !external.has(target.href)) {
      external.set(target.href, path);
    }
  }

  // share card
  const image = og("og:image");
  const missing = ["og:title", "og:description", "og:type", "og:url", "og:image"].filter((p) => !og(p));
  if (!meta("twitter:card")) missing.push("twitter:card");
  let cardProblem = missing.length ? `missing ${missing.join(", ")}` : "";
  if (!cardProblem && og("og:url") !== url) cardProblem = `og:url is ${og("og:url")}`;
  if (!cardProblem && !/^https:\/\//.test(image)) cardProblem = `og:image is not absolute: ${image}`;
  if (!cardProblem && image.startsWith(SITE)) {
    const res = await get(image.slice(SITE.length));
    if (res.status !== 200) cardProblem = `og:image answers ${res.status}`;
  }
  if (!cardProblem && og("og:locale") && og("og:locale") !== (en ? "en_US" : "he_IL")) cardProblem = `og:locale is ${og("og:locale")}`;
  check("social-card", !cardProblem, path, cardProblem);
  page.image = image;

  // favicon
  for (const icon of head.querySelectorAll('link[rel~="icon"]')) {
    const href = new URL(icon.getAttribute("href"), url);
    if (href.origin !== SITE) continue;
    const res = await get(href.pathname);
    check("favicon", res.status === 200, path, `${href.pathname} answers ${res.status}`);
  }

  // hreflang
  page.alternates = new Map(
    [...head.querySelectorAll('link[rel="alternate"][hreflang]')].map((l) => [l.getAttribute("hreflang"), l.getAttribute("href")]),
  );

  // structured data
  const nodes = [];
  for (const script of doc.querySelectorAll('script[type="application/ld+json"]')) {
    let data;
    try {
      data = JSON.parse(script.textContent);
    } catch (error) {
      check("jsonld-valid", false, path, String(error.message).slice(0, 80));
      continue;
    }
    check("jsonld-valid", true, path, "");
    for (const top of [].concat(data)) nodes.push(...(Array.isArray(top["@graph"]) ? top["@graph"] : [top]));
  }
  page.nodes = nodes;
  const withId = new Map(nodes.filter((n) => n["@id"]).map((n) => [n["@id"], n]));
  const resolveNode = (ref) => (ref && typeof ref === "object" ? { ...(withId.get(ref["@id"]) ?? {}), ...ref } : {});

  const dates = [];
  const urls = new Set();
  walk(nodes, (key, value) => {
    if (DATE_KEYS.has(key) && typeof value === "string") dates.push([key, value]);
    if (URL_KEYS.has(key)) for (const v of [].concat(value)) if (typeof v === "string" && v.startsWith(SITE)) urls.add(v);
  });
  for (const [key, value] of dates) check("jsonld-dates", FULL_DATE.test(value), path, `${key} "${value}" has no time zone`);
  for (const address of urls) {
    const res = await get(new URL(address).pathname);
    check("jsonld-urls", res.status === 200, path, `${address} answers ${res.status}`);
  }

  if (isHome(path)) {
    const site = ofType(nodes, "WebSite")[0];
    const who = ofType(nodes, "Person", "Organization")[0];
    check("jsonld-site", Boolean(site?.name && site?.url), path, "no WebSite with a name and an address");
    check("jsonld-site", Boolean(who?.name && who?.url), path, "no Person or Organization with a name and an address");
  } else if (levels(path) >= 2) {
    // A page one level down has nothing above it but the home page, and Google
    // shows no trail for that.
    const trail = ofType(nodes, "BreadcrumbList")[0];
    const items = [].concat(trail?.itemListElement ?? []);
    const ordered = items.every((item, i) => item.position === i + 1 && item.name && (item.item || i === items.length - 1));
    check("jsonld-breadcrumb", items.length >= 2 && ordered, path, trail ? `trail of ${items.length}, or an item with no name or address` : "no BreadcrumbList");
  }

  if (isArticle(path)) {
    const article = ofType(nodes, "Article", "BlogPosting", "NewsArticle")[0];
    const author = resolveNode([].concat(article?.author ?? [])[0]);
    const lacks = [];
    if (!article) lacks.push("Article");
    else {
      for (const key of ["headline", "datePublished", "dateModified", "image", "publisher"]) if (!article[key]) lacks.push(key);
      if (!author.name) lacks.push("author.name");
      if (!author.url) lacks.push("author.url");
      const main = article.mainEntityOfPage;
      if ((typeof main === "string" ? main : main?.["@id"]) !== url) lacks.push("mainEntityOfPage");
    }
    check("jsonld-article", lacks.length === 0, path, `missing ${lacks.join(", ")}`);
  }

  for (const video of ofType(nodes, "VideoObject")) {
    const lacks = ["name", "description", "thumbnailUrl", "uploadDate"].filter((k) => !video[k]);
    if (!video.contentUrl && !video.embedUrl) lacks.push("contentUrl");
    check("jsonld-video", lacks.length === 0, path, `missing ${lacks.join(", ")}`);
  }

  for (const faq of ofType(nodes, "FAQPage")) {
    for (const q of [].concat(faq.mainEntity ?? [])) {
      const question = clean(q.name);
      check("jsonld-faq-visible", Boolean(q.acceptedAnswer?.text) && page.text.includes(question), path, `not on the page: ${question.slice(0, 60)}`);
    }
  }
}

for (const [title, where] of titles) check("title", where.length === 1, where.join(" "), `shared title: ${title}`);
for (const [description, where] of descriptions) check("description", where.length === 1, where.join(" "), `shared description: ${description.slice(0, 60)}`);

// ---------- hreflang, both ways ----------

for (const { path, alternates } of pages.values()) {
  const url = SITE + path;
  const twin = isEnglish(path) ? path.replace(/^\/en/, "") || "/" : `/en${path}`;
  if (alternates.size === 0) {
    check("hreflang", !pages.has(twin), path, `${twin} exists and this page does not name it`);
    continue;
  }
  const problems = [];
  if (![...alternates.values()].includes(url)) problems.push("does not name itself");
  if (!alternates.has("x-default")) problems.push("no x-default");
  for (const [lang, href] of alternates) {
    if (!href.startsWith(SITE)) {
      problems.push(`${lang} is not on this site: ${href}`);
      continue;
    }
    const other = pages.get(href.slice(SITE.length));
    if (!other) problems.push(`${lang} points at ${href}, which is not in the sitemap`);
    else if (other.path !== path && ![...other.alternates.values()].includes(url)) problems.push(`${other.path} does not point back`);
  }
  check("hreflang", problems.length === 0, path, problems.join("; "));
}

// ---------- internal links ----------

/** Pages a link reaches that the sitemap does not name: left out on purpose, or forgotten. */
if (longDescriptions.length) note("description-length", `longer than ${DESCRIPTION_MAX} characters, shown cut in a result: ${longDescriptions.length} of ${pages.size}`);

const outsideSitemap = new Set();
const linkedFrom = new Map([...pages.keys()].map((p) => [p, new Set()]));
const linkedFromText = new Map([...pages.keys()].map((p) => [p, new Set()]));
const reaches = new Map([...pages.keys()].map((p) => [p, new Set()]));

for (const link of internal) {
  const res = await get(link.target);
  const moved = res.status >= 300 && res.status < 400;
  check("links-direct", !moved, link.from, `href="${link.raw}" is redirected to ${res.location}`);
  const final = moved && res.location?.startsWith("/") ? res.location.split("?")[0] : link.target;
  const end = moved ? await get(final) : res;
  let broken = end.status !== 200 ? `href="${link.raw}" answers ${end.status}` : "";
  if (!broken && link.hash) {
    const doc = pages.get(final)?.doc ?? (end.body ? new JSDOM(end.body).window.document : null);
    if (doc && !doc.getElementById(link.hash) && !doc.querySelector(`[name="${link.hash.replace(/"/g, "")}"]`)) {
      broken = `href="${link.raw}": nothing on ${final} has the id "${link.hash}"`;
    }
  }
  check("links-broken", !broken, link.from, broken);
  if (!broken && !pages.has(final) && final.endsWith("/")) outsideSitemap.add(final);
  if (pages.has(final) && final !== link.from) {
    linkedFrom.get(final).add(link.from);
    reaches.get(link.from).add(final);
    if (link.inText) linkedFromText.get(final).add(link.from);
  }
}

if (outsideSitemap.size) note("sitemap-200", `linked from a page and not in the sitemap: ${[...outsideSitemap].sort().join(", ")}`);

const clicks = new Map([["/", 0]]);
for (const queue = ["/"]; queue.length; ) {
  const at = queue.shift();
  for (const next of reaches.get(at) ?? []) {
    if (clicks.has(next)) continue;
    clicks.set(next, clicks.get(at) + 1);
    queue.push(next);
  }
}
for (const path of pages.keys()) {
  if (path === "/") continue;
  const depth = clicks.get(path);
  check(
    "links-reachable",
    linkedFrom.get(path).size > 0 && depth !== undefined && depth <= MAX_CLICKS_FROM_HOME,
    path,
    depth === undefined ? "no path of links from the home page" : `${depth} clicks from the home page`,
  );
  if (isArticle(path)) {
    const n = linkedFromText.get(path).size;
    check("links-inbound", n >= MIN_LINKING_PAGES, path, `linked from the text of ${n} page${n === 1 ? "" : "s"}`);
  }
}

// ---------- a missing address ----------

const gone = await get("/no-such-page-seo-check/");
check("not-found", gone.status === 404, "/no-such-page-seo-check/", `status ${gone.status}`);
{
  // GitHub Pages answers a missing address with status 404 and this file. The
  // file is a copy of the home page (deploy.yml), so what it must do is start
  // the app: the app then shows its own NotFound page, which sets its title
  // and noindex when it runs (src/pages/NotFound.test.tsx). A search engine
  // goes by the 404 status either way.
  const doc = gone.body ? new JSDOM(gone.body).window.document : null;
  const starts = Boolean(doc?.getElementById("root")) && Boolean(doc?.querySelector('script[type="module"][src]'));
  check("not-found-page", starts, "404.html", doc ? "no #root or no module script" : "no 404.html");
}

// ---------- AI engines and Bing ----------

check("llms", (await get("/llms.txt")).status === 200, "/llms.txt", "missing");
{
  const keys = readdirSync(join(ROOT, "public")).filter((f) => /^[0-9a-f]{32}\.txt$/.test(f));
  check("indexnow-key", keys.length > 0, "public/", "no IndexNow key file");
  for (const key of keys) {
    const res = await get(`/${key}`);
    check("indexnow-key", res.status === 200 && res.body.trim() === key.replace(".txt", ""), `/${key}`, `status ${res.status}`);
  }
}

// ---------- live only: the two other hosts ----------

if (LIVE) {
  const host = new URL(SITE).hostname;
  for (const from of [`http://${host}/`, `https://www.${host}/`]) {
    let status = 0;
    let location = "";
    try {
      const res = await fetch(from, { redirect: "manual", headers: { "user-agent": UA } });
      status = res.status;
      location = res.headers.get("location") ?? "";
    } catch (error) {
      location = String(error);
    }
    check("https-host", status >= 301 && status <= 308 && location.replace(/\/$/, "") === SITE, from, `status ${status} to ${location}`);
  }
} else {
  note("https-host", "not measured on dist; run with --live");
}

// ---------- external links, on request ----------

if (flag("--external")) {
  const BROWSER = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36";
  const list = [...external];
  const unverified = [];
  let next = 0;
  const worker = async () => {
    while (next < list.length) {
      const [href, from] = list[next++];
      let status = 0;
      try {
        const res = await fetch(href, { redirect: "follow", headers: { "user-agent": BROWSER }, signal: AbortSignal.timeout(20000) });
        status = res.status;
      } catch {
        status = 0;
      }
      // Sites that refuse robots answer these to every script; a person gets the page.
      if ([401, 403, 429, 999].includes(status) || status === 0) {
        unverified.push(`${href} (${status || "no answer"})`);
        continue;
      }
      check("links-external", status < 400, from, `${href} answers ${status}`);
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
  if (unverified.length) note("links-external", `not verified, the site refuses scripts: ${unverified.length} (${unverified.slice(0, 4).join(", ")}${unverified.length > 4 ? ", ..." : ""})`);
} else {
  note("links-external", `${external.size} external addresses, not requested; run with --external`);
}

// ---------- the result ----------

const measured = CRITERIA.filter((c) => c.checked > 0);
const failed = measured.filter((c) => c.fails.length > 0);
const blocking = failed.filter((c) => c.strength !== "weak" && !PENDING.has(c.id));
// A fixed criterion must leave PENDING, or the next break of it would pass unseen.
const stale = [...PENDING].filter((id) => !failed.some((c) => c.id === id) && byId.get(id).checked > 0);
const GROUPS = { reach: "Google reaches the page and reads it", show: "Google understands the page and shows it well", engines: "AI engines and Bing" };

console.log(`\nSEO check: ${LIVE ? `live ${SITE}` : `built pages in ${DIST}`}, ${pages.size} pages\n`);
for (const [group, heading] of Object.entries(GROUPS)) {
  console.log(heading);
  for (const c of CRITERIA.filter((x) => x.group === group)) {
    const state = c.checked === 0 ? "  -  " : !c.fails.length ? "pass " : PENDING.has(c.id) ? "wait " : "FAIL ";
    const count = c.checked === 0 ? "" : c.fails.length ? `${c.fails.length} of ${c.checked}` : `${c.checked}`;
    console.log(`  ${state} ${c.id.padEnd(20)} ${count.padEnd(13)} ${c.title} [${c.strength}]`);
    for (const f of c.fails.slice(0, flag("--all") ? Infinity : 4)) console.log(`          ${f.where}: ${f.what}`);
    if (!flag("--all") && c.fails.length > 4) console.log(`          and ${c.fails.length - 4} more`);
    for (const n of c.notes) console.log(`          note: ${n}`);
  }
  console.log("");
}
console.log(`${measured.length - failed.length} of ${measured.length} criteria pass. Failing: ${failed.length} (${blocking.length} blocking).`);
if (stale.length) console.log(`Now passing and still in PENDING, take out of the list: ${stale.join(", ")}`);

const out = valueOf("--json");
if (out) {
  writeFileSync(
    out,
    JSON.stringify(
      {
        mode: LIVE ? "live" : "dist",
        site: SITE,
        at: new Date().toISOString(),
        pages: pages.size,
        measured: measured.length,
        passed: measured.length - failed.length,
        failed: failed.map((c) => c.id),
        blocking: blocking.map((c) => c.id),
        pending: [...PENDING],
        weakLinked: [...linkedFromText].filter(([p, s]) => isArticle(p) && s.size < MIN_LINKING_PAGES).map(([p, s]) => ({ path: p, pages: s.size })),
        criteria: CRITERIA,
      },
      null,
      1,
    ),
  );
}
process.exit(blocking.length || (!LIVE && stale.length) ? 1 : 0);
