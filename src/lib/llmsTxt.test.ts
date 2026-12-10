import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  loadSitePages,
  llmsPages,
  pageSummary,
  buildLlmsTxt,
  articleSlugs,
} from "../../scripts/sitePages.mjs";
import { insights } from "@/lib/insightsHe";
import { insightsEn } from "@/lib/insightsEn";
import { insightSections } from "@/data/insightSections";
import { insightSectionsEn } from "@/data/insightSectionsEn";
import { articlesIn, insightsIndexLd } from "@/lib/insights";

/**
 * 11.12: the served llms.txt is the hand-written head in public/llms.txt plus a
 * list of every page, built at prerender from each captured page's own title
 * and description. Until then the list was kept by hand and named the English
 * articles and none of the Hebrew ones.
 */
const ROOT = process.cwd();
const data = loadSitePages(ROOT);
const head = readFileSync(join(ROOT, "public", "llms.txt"), "utf8");
type LlmsPage = { path: string; article: boolean; lang: "he" | "en" };
const pages: LlmsPage[] = llmsPages(ROOT);
const fake = Object.fromEntries(pages.map((p) => [p.path, { title: `T ${p.path}`, description: `D ${p.path}` }]));

describe("llms.txt", () => {
  it("lists every article in both languages", () => {
    const paths = pages.map((p) => p.path);
    const he = articleSlugs(ROOT, "content/insights");
    const en = articleSlugs(ROOT, "content/en/insights");
    expect(he.length).toBeGreaterThan(10);
    expect(en.length).toBeGreaterThan(10);
    for (const s of he) expect(paths).toContain(`/insights/${s}`);
    for (const s of en) expect(paths).toContain(`/en/insights/${s}`);
  });

  it("leaves out exactly the pages marked llms: false", () => {
    const skipped = data.pages.filter((p: { llms?: boolean }) => p.llms === false).map((p: { path: string }) => p.path);
    expect(skipped.sort()).toEqual(["/accessibility", "/en/accessibility", "/en/privacy", "/privacy"]);
    for (const s of skipped) expect(pages.map((p) => p.path)).not.toContain(s);
    expect(pages.map((p) => p.path)).toContain("/");
    expect(pages.map((p) => p.path)).toContain("/en/insights");
  });

  it("keeps no hand list of article addresses in the head, so nothing drifts", () => {
    expect(head).not.toMatch(/corsys\.co\.il\/(en\/)?insights\/[a-z0-9-]+/);
    expect(head).toMatch(/\n## Contact/);
  });

  it("puts four lists before Contact, one line per page, each with its full address", () => {
    const out = buildLlmsTxt(head, pages, fake, data.site);
    const at = (s: string) => out.indexOf(s);
    expect(at("## Pages in Hebrew")).toBeGreaterThan(0);
    expect(at("## Pages in Hebrew")).toBeLessThan(at("## Articles in Hebrew"));
    expect(at("## Articles in Hebrew")).toBeLessThan(at("## Pages in English"));
    expect(at("## Pages in English")).toBeLessThan(at("## Articles in English"));
    expect(at("## Articles in English")).toBeLessThan(at("## Contact"));
    for (const p of pages) {
      const url = `${data.site}${p.path === "/" ? "/" : `${p.path}/`}`;
      expect(out).toContain(`- [T ${p.path}](${url}): D ${p.path}`);
    }
    expect(out).toContain("## License");
    expect(out).not.toContain("\r");
  });

  it("fails the build on a page with no title or description", () => {
    expect(() => buildLlmsTxt(head, pages, {}, data.site)).toThrow(/no title or description/);
    expect(() => buildLlmsTxt("# x\n", pages, fake, data.site)).toThrow(/Contact/);
  });

  it("reads a captured page's title without the brand, and decodes entities", () => {
    expect(
      pageSummary('<title>Why &quot;no&quot; | COR-SYS</title><meta name="description" content="A &amp; B,\n C">')
    ).toEqual({ title: 'Why "no"', description: "A & B, C" });
    expect(pageSummary("<title>תובנות, COR-SYS | ארז טל-שיר</title>").title).toBe("תובנות, COR-SYS");
  });
});

describe("the articles index as structured data", () => {
  for (const [lang, sections, list, base] of [
    ["he", insightSections, insights, "https://corsys.co.il/insights/"],
    ["en", insightSectionsEn, insightsEn, "https://corsys.co.il/en/insights/"],
  ] as const) {
    it(`${lang}: lists exactly the articles the page shows, in its order`, () => {
      const ld = insightsIndexLd({ lang, name: "n", description: "d", sections, list });
      const shown = sections.flatMap((s) => articlesIn(s.id, list));
      expect(ld["@type"]).toBe("CollectionPage");
      expect(ld.url).toBe(base);
      expect(ld.mainEntity.numberOfItems).toBe(shown.length);
      expect(ld.mainEntity.itemListElement.map((i) => i.url)).toEqual(shown.map((a) => `${base}${a.slug}/`));
      expect(ld.mainEntity.itemListElement.map((i) => i.position)).toEqual(shown.map((_, i) => i + 1));
      expect(shown.length).toBeGreaterThan(10);
      // An article with no section is live but not on the page, so not in the list.
      const unlisted = list.filter((a) => !a.section).map((a) => `${base}${a.slug}/`);
      for (const u of unlisted) expect(ld.mainEntity.itemListElement.map((i) => i.url)).not.toContain(u);
    });
  }
});
