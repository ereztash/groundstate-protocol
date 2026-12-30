import { describe, it, expect } from "vitest";
import { pageTitle, TITLE_ROOM } from "./pageTitle";
import { insights } from "./insightsHe";
import { insightsEn } from "./insightsEn";

/** 31.12: a title keeps the site's name only when the two fit in a search result. */
describe("pageTitle", () => {
  it("adds the site's name to a title that leaves room for it", () => {
    expect(pageTitle("Why you don't charge what you're worth")).toBe("Why you don't charge what you're worth | COR-SYS");
  });

  it("leaves the name off when the two would not fit", () => {
    const long = "How to price your services as a freelancer, and write a price quote";
    expect(pageTitle(long)).toBe(long);
    expect(pageTitle("x".repeat(TITLE_ROOM - 10))).toBe(`${"x".repeat(TITLE_ROOM - 10)} | COR-SYS`);
    expect(pageTitle("x".repeat(TITLE_ROOM - 9))).toBe("x".repeat(TITLE_ROOM - 9));
  });

  it("gives every listed article a title of 70 characters or fewer, in both languages", () => {
    // The three articles left out of the lists and the sitemap (28.11) are not
    // measured, here or in scripts/seo-check.mjs.
    for (const a of [...insights, ...insightsEn].filter((i) => i.listed)) {
      const shown = pageTitle(a.seoTitle ?? a.title);
      expect(shown.length, `${a.slug}: ${shown}`).toBeLessThanOrEqual(70);
    }
  });

  it("opens a shorter search title with the article's own first words", () => {
    // seoTitle is a shorter cut of the title, not another title: the result a
    // reader clicks and the heading they land on start the same way.
    for (const a of [...insights, ...insightsEn].filter((i) => i.seoTitle)) {
      const opening = a.seoTitle!.split(/[,:]/)[0];
      expect(a.title.startsWith(opening), `${a.slug}: "${a.seoTitle}"`).toBe(true);
      expect(a.seoTitle!.length, a.slug).toBeLessThan(a.title.length);
    }
  });
});
