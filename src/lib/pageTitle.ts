/**
 * A page's <title>: its own title, then the site's name when both fit in what
 * a search result shows (31.12).
 *
 * Google cuts a title to the width of the result, about 60 characters, and
 * shows the site's name on its own line above it. Every article's title ended
 * " | COR-SYS", and on ten English pages that pushed the title past 70
 * characters, so the result cut the title's own words to keep a name that is
 * shown anyway (scripts/seo-check.mjs, title-length).
 */
export const TITLE_ROOM = 60;

export function pageTitle(title: string, site = "COR-SYS"): string {
  const whole = `${title} | ${site}`;
  return whole.length <= TITLE_ROOM ? whole : title;
}
