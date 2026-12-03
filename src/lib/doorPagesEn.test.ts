import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";

/**
 * The English articles (2.12), content/en/insights.
 *
 * - Every one is a door page (step: sentence). A door page carries no word on
 *   payment, in English either: not "free", not "no cost". (Until 3.12 the
 *   Hebrew call box said "ללא עלות"; noPaymentWords.test.ts keeps it out now.)
 * - Each opens on the reader, as the Hebrew doors do: three paragraphs before
 *   the first heading.
 * - It is the English version of a Hebrew article, under the same slug, so
 *   the two are one pair for search engines.
 * - A link to another article goes only to an English article that exists. A
 *   Hebrew-only article is not linked from English copy.
 * - Quoted client words say they were translated from Hebrew.
 */
const ROOT = process.cwd();
const EN = join(ROOT, "content", "en", "insights");
const HE = join(ROOT, "content", "insights");
const PAY_EN = /\bfree\b|no cost|no charge|free of charge|complimentary|discount|special (price|offer)/i;

const files = readdirSync(EN).filter((f) => f.endsWith(".md"));
const pages = files.map((f) => ({ file: f, raw: readFileSync(join(EN, f), "utf8") }));
const front = (raw: string) => raw.split(/\r?\n---/)[0];
const body = (raw: string) => raw.replace(/^---[\s\S]*?\r?\n---\r?\n/, "").trim();

describe("English articles", () => {
  it("exist", () => {
    expect(pages.length).toBeGreaterThanOrEqual(4);
  });

  it.each(pages)("$file is a door page", ({ raw }) => {
    expect(/^step:\s*sentence\s*$/m.test(front(raw))).toBe(true);
  });

  it.each(pages)("$file carries no word on payment", ({ raw }) => {
    const hits = raw.split(/\r?\n/).filter((l) => PAY_EN.test(l));
    expect(hits).toEqual([]);
  });

  it.each(pages)("$file opens on the reader, with three paragraphs before any heading", ({ raw }) => {
    const blocks = body(raw).split(/\r?\n\s*\r?\n/);
    const firstHeading = blocks.findIndex((b) => b.startsWith("#"));
    expect(firstHeading === -1 || firstHeading >= 3).toBe(true);
  });

  it.each(pages)("$file has a Hebrew article under the same slug", ({ file }) => {
    expect(existsSync(join(HE, file))).toBe(true);
  });

  it.each(pages)("$file links only to English articles that exist", ({ raw }) => {
    const links = [...body(raw).matchAll(/\]\(\.\.\/([a-z0-9-]+)\/?\)/g)].map((m) => m[1]);
    for (const slug of links) {
      expect(files, `link to ../${slug}/`).toContain(`${slug}.md`);
    }
    // No absolute link back into the Hebrew library from English copy.
    expect(body(raw)).not.toMatch(/\]\(\/insights\//);
  });

  it.each(pages)("$file says quoted client words are translated", ({ raw }) => {
    const quotes = body(raw)
      .split(/\r?\n\s*\r?\n/)
      .filter((b) => /^"/.test(b.trim()));
    if (quotes.length > 0) expect(body(raw)).toMatch(/translated from Hebrew/);
  });
});
