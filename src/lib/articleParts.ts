/**
 * An article's text, cut where a tool sits in it (31.12).
 *
 * An article is HTML made from markdown when the site is built. A place in it
 * that the reader works in, and not only reads, is marked in the markdown with
 * an empty `<div data-tool="name"></div>` on a line of its own. The page draws
 * the text before it, the tool, and the text after it.
 */
export type ArticlePart = { html: string } | { tool: string };

const MARK = /<div data-tool="([a-z-]+)"><\/div>/;

export function articleParts(html: string): ArticlePart[] {
  const parts: ArticlePart[] = [];
  let rest = html;
  for (;;) {
    const m = MARK.exec(rest);
    if (!m) break;
    const before = rest.slice(0, m.index);
    if (before.trim()) parts.push({ html: before });
    parts.push({ tool: m[1] });
    rest = rest.slice(m.index + m[0].length);
  }
  if (rest.trim() || parts.length === 0) parts.push({ html: rest });
  return parts;
}
