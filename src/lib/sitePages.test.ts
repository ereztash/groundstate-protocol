import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { loadSitePages, listedPages, prerenderRoutes, buildSitemap } from "../../scripts/sitePages.mjs";

/**
 * 6.12: the site keeps one list of pages, src/data/sitePages.json. The prerender
 * and the sitemap are derived from it. App.tsx still wires each path to its
 * component by hand, so this test is what keeps the two in step: a <Route> that
 * is not in the list, or a listed page with no <Route>, fails here.
 */
const ROOT = process.cwd();
const data = loadSitePages(ROOT);

const appRoutes = [...readFileSync(join(ROOT, "src", "App.tsx"), "utf8").matchAll(/<Route path="([^"]+)"/g)]
  .map((m) => m[1])
  .filter((p) => p !== "*");

describe("one list of pages", () => {
  it("App.tsx routes exactly the pages in sitePages.json", () => {
    const expected = data.pages.flatMap((p: { path: string; articles?: unknown }) =>
      p.articles ? [p.path, `${p.path}/:slug`] : [p.path]
    );
    expect([...appRoutes].sort()).toEqual([...expected].sort());
  });

  it("every path is written once, without a trailing slash", () => {
    const paths = data.pages.map((p: { path: string }) => p.path);
    expect(new Set(paths).size).toBe(paths.length);
    for (const p of paths) expect(p === "/" || (/^\//.test(p) && !p.endsWith("/"))).toBe(true);
  });

  it("every articles folder exists and holds articles", () => {
    for (const p of data.pages.filter((x: { articles?: unknown }) => x.articles)) {
      expect(existsSync(join(ROOT, p.articles.dir))).toBe(true);
      expect(listedPages(ROOT).some((l: { path: string }) => l.path.startsWith(`${p.path}/`))).toBe(true);
    }
  });

  it("the prerender captures every listed page and no unlisted one", () => {
    const routes = prerenderRoutes(ROOT);
    expect(routes).toContain("/");
    expect(routes).toContain("/en/bidul");
    for (const p of data.pages.filter((x: { listed?: boolean }) => x.listed === false)) {
      expect(routes).not.toContain(p.path);
    }
  });

  it("the end-to-end prerender check only names pages that are in the list", () => {
    const spec = readFileSync(join(ROOT, "e2e", "prerender.spec.ts"), "utf8");
    const checked = [...spec.matchAll(/\{ path: "([^"]*)"/g)].map((m) => `/${m[1]}`.replace(/^\/$/, "/"));
    expect(checked.length).toBeGreaterThan(5);
    const routes = new Set(prerenderRoutes(ROOT));
    expect(checked.filter((p) => !routes.has(p))).toEqual([]);
  });
});

describe("the sitemap", () => {
  const fixed = () => "2026-01-01";
  const xml = buildSitemap(ROOT, fixed);
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

  it("has one address per listed page, with a trailing slash", () => {
    const listed = listedPages(ROOT);
    expect(locs).toHaveLength(listed.length);
    expect(new Set(locs).size).toBe(locs.length);
    expect(locs).toContain(`${data.site}/`);
    expect(locs).toContain(`${data.site}/en/insights/how-to-price-a-service/`);
    expect(locs.filter((l) => l !== `${data.site}/` && !l.endsWith("/"))).toEqual([]);
  });

  it("leaves out the pages marked listed: false", () => {
    expect(locs.some((l) => l.includes("/case-intake"))).toBe(false);
    expect(locs.some((l) => l.includes("/guarantee-review"))).toBe(false);
  });

  it("dates an article by its last change, and by its own date when there is no history", () => {
    expect(xml).toContain("<lastmod>2026-01-01</lastmod>");
    const noHistory = buildSitemap(ROOT, () => undefined);
    const block = noHistory.split("</url>").find((u) => u.includes("/insights/how-to-price-a-service/<"));
    expect(block).toMatch(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
  });
});
