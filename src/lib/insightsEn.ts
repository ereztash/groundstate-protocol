import { load, type Insight } from "./insights";

/** The English articles, text and all (3.12: one module per language; see insights.ts). */
const raws = import.meta.glob("../../content/en/insights/*.md", {
  // Body already in HTML, rendered at build time (articleHtml.ts, 6.12).
  query: "?article",
  import: "default",
  eager: true,
}) as Record<string, string>;

export const insightsEn: Insight[] = load(raws);
