import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { marked } from "marked";
import { insights } from "@/lib/insightsHe";
import { insightsEn } from "@/lib/insightsEn";

/**
 * 6.12: the articles' markdown is rendered when the site is built
 * (articleHtml.ts), not in the browser. These tests hold the two things that
 * move must keep: every article reads exactly as it did when the page ran
 * marked itself, and the page no longer carries the library.
 */
const ROOT = process.cwd();

/** What the article page computed in the browser before 6.12. */
function browserHtml(file: string): string {
  const raw = readFileSync(file, "utf8");
  const m = raw.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n?([\s\S]*)$/);
  const body = (m ? m[1] : raw).trim();
  return (marked.parse(body, { async: false }) as string).trim();
}

describe("articles rendered at build time", () => {
  for (const [dir, list] of [
    ["content/insights", insights],
    ["content/en/insights", insightsEn],
  ] as const) {
    it(`${dir}: every article's HTML is what the page used to render`, () => {
      const files = readdirSync(join(ROOT, dir)).filter((f) => f.endsWith(".md"));
      expect(list).toHaveLength(files.length);
      for (const f of files) {
        const a = list.find((x) => x.slug === f.replace(/\.md$/, ""))!;
        expect(a.html.trim()).toBe(browserHtml(join(ROOT, dir, f)));
      }
    });
  }

  it("the article page does not import the markdown library", () => {
    const page = readFileSync(join(ROOT, "src", "pages", "InsightArticle.tsx"), "utf8");
    expect(page).not.toMatch(/from\s+["']marked["']/);
  });
});
