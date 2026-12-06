import { readFileSync } from "fs";
import { marked } from "marked";
import type { Plugin } from "vite";

/**
 * The articles' markdown becomes HTML here, when the site is built (6.12), and
 * no longer in the reader's browser. Until then the article page shipped the
 * markdown library (marked, about 12 kB gzip of the page's 14) to turn text
 * that never changes after the build into the same HTML on every visit.
 *
 * An import of "<file>.md?article" gives the file's text with its front matter
 * as it is, for src/lib/insights.ts to read, and the body after it already in
 * HTML. The two article modules (src/lib/insightsHe.ts, insightsEn.ts) import
 * their folders this way; vite.config.ts and vitest.config.ts both load the
 * plugin, so the tests read the same HTML the site serves.
 */
const QUERY = "?article";

/** The front matter block (with its closing line) and the markdown after it. */
export function splitFrontMatter(text: string): { head: string; body: string } {
  const m = text.match(/^(---\r?\n[\s\S]*?\r?\n---\r?\n?)([\s\S]*)$/);
  return m ? { head: m[1], body: m[2] } : { head: "", body: text };
}

/** The article's text with its body in HTML, rendered as the page rendered it. */
export function articleToHtml(text: string): string {
  const { head, body } = splitFrontMatter(text);
  return head + (marked.parse(body.trim(), { async: false }) as string);
}

export function articleHtml(): Plugin {
  return {
    name: "article-html",
    enforce: "pre",
    load(id) {
      if (!id.endsWith(`.md${QUERY}`)) return null;
      const file = id.slice(0, -QUERY.length);
      this.addWatchFile(file);
      return `export default ${JSON.stringify(articleToHtml(readFileSync(file, "utf8")))};`;
    },
  };
}
