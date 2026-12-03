import { readdirSync } from "fs";
import path from "path";

/**
 * Which article slugs exist in each language, read from the file names when
 * the config loads and handed to the app as the constant __INSIGHT_SLUGS__
 * (3.12). The app needs only this about the other language, for hreflang and
 * the language link, and the articles' text stays in one module per language
 * (src/lib/insightsHe.ts, src/lib/insightsEn.ts). A glob that was not eager
 * would also give the names, but its import map lands in the entry chunk,
 * over the initial budget. The dev server reads the names once at start, so a
 * new article file needs a restart to get its pair.
 */
const slugs = (dir: string) =>
  readdirSync(path.resolve(__dirname, dir))
    .filter((f) => f.endsWith(".md"))
    .map((f) => f.slice(0, -3))
    .sort();

export const insightSlugsDefine = {
  __INSIGHT_SLUGS__: JSON.stringify({ he: slugs("content/insights"), en: slugs("content/en/insights") }),
};
