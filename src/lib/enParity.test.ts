import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

/**
 * 3.12, Erez: everything that exists in Hebrew exists in English too. A
 * Hebrew page or article without an English twin fails here, unless it is
 * listed below with the reason it waits. An entry whose twin has arrived fails
 * too, so the list never keeps a page that no longer waits.
 */
const ROOT = process.cwd();

const WAITING_ROUTES: Record<string, string> = {
  "/case-intake": "internal intake form, off in production (CASE_INTAKE_ENABLED)",
  "/guarantee-review": "internal review form, off in production (CASE_INTAKE_ENABLED)",
  "/bidul/prompt": "the text for a chat was checked against a model in Hebrew only (31.12); the English text waits for its own check",
};

const WAITING_ARTICLES: Record<string, string> = {
  "from-best-client-to-one-offer": "a client's story; English waits for her consent",
};

const routes = [...readFileSync(join(ROOT, "src", "App.tsx"), "utf8").matchAll(/<Route path="([^"]+)"/g)].map(
  (m) => m[1]
);
const hebrewRoutes = routes.filter((p) => p !== "*" && p !== "/" && !/^\/en(\/|$)/.test(p));
const englishRoutes = new Set(routes.filter((p) => /^\/en(\/|$)/.test(p)));

const slugs = (dir: string) =>
  readdirSync(join(ROOT, ...dir.split("/")))
    .filter((f) => f.endsWith(".md"))
    .map((f) => f.slice(0, -3));
const hebrewArticles = slugs("content/insights");
const englishArticles = new Set(slugs("content/en/insights"));

describe("every Hebrew page has an English twin", () => {
  it("reads the routes and the articles", () => {
    expect(hebrewRoutes.length).toBeGreaterThan(5);
    expect(englishRoutes.has("/en")).toBe(true);
    expect(hebrewArticles.length).toBeGreaterThan(5);
  });

  it("routes: /x has /en/x, or waits with a reason", () => {
    const missing = hebrewRoutes.filter((p) => !englishRoutes.has("/en" + p) && !(p in WAITING_ROUTES));
    expect(missing).toEqual([]);
  });

  it("articles: content/insights/x.md has content/en/insights/x.md, or waits with a reason", () => {
    const missing = hebrewArticles.filter((s) => !englishArticles.has(s) && !(s in WAITING_ARTICLES));
    expect(missing).toEqual([]);
  });

  it("nothing waits that already has its twin", () => {
    const stale = [
      ...Object.keys(WAITING_ROUTES).filter((p) => englishRoutes.has("/en" + p)),
      ...Object.keys(WAITING_ARTICLES).filter((s) => englishArticles.has(s)),
    ];
    expect(stale).toEqual([]);
  });

  it("every waiting entry is still a Hebrew page", () => {
    const gone = [
      ...Object.keys(WAITING_ROUTES).filter((p) => !hebrewRoutes.includes(p)),
      ...Object.keys(WAITING_ARTICLES).filter((s) => !hebrewArticles.includes(s)),
    ];
    expect(gone).toEqual([]);
  });
});
