/**
 * Insights (articles) content layer. Each article is a markdown file in
 * content/insights/<slug>.md with a small frontmatter block. Vite imports them
 * all at build time (import.meta.glob, raw), so adding an article = drop a file.
 * The prerender step (scripts/prerender.mjs) bakes each one to a static
 * /insights/<slug>/index.html with its own meta + Article JSON-LD.
 */

export type Insight = {
  slug: string;
  title: string;
  description: string;
  /**
   * A shorter cut of the title for the browser tab and the search result
   * ("seoTitle: ..."), for a title too long to be shown whole there (31.12).
   * The heading on the page and the share card keep the full title.
   */
  seoTitle?: string;
  subtitle?: string;
  /** ISO date (YYYY-MM-DD). */
  date: string;
  /**
   * ISO date of the last real content change ("updated: 2026-12-01"). Emitted
   * as dateModified and shown beside the date; unset means never revised.
   * 1.12: the pricing page was deepened into a full guide for AI answers, and
   * the site layers audit of 17.11 had found no article carrying dateModified.
   */
  updated?: string;
  /**
   * The /insights section that lists the article ("section: pricing") and its
   * place there ("order: 2"). The sections are src/data/insightSections.ts.
   * No section: the page stays live at its address and is not listed.
   */
  section?: string;
  order?: number;
  /**
   * The body as HTML. The file is markdown; articleHtml.ts renders it when the
   * site is built (6.12), so the page does not carry a markdown library.
   */
  html: string;
  /**
   * The page's closing step. Unset: the site's call box. "sentence": a door
   * page (2026-11-23), which opens on the reader's problem and closes on one
   * small step, sending today's sentence on WhatsApp, with no word on price.
   */
  step?: "sentence";
  /**
   * "listed: no" in the frontmatter keeps the page live at its address but
   * leaves it out of "עוד תובנות" at the foot of each article. (/insights
   * lists by section; an article with none is not listed there.) Erez, 28.11:
   * the three articles that failed the readers' test of 24.11 leave the list,
   * and their addresses stay so an old link does not break.
   */
  listed: boolean;
};

/**
 * The articles' text lives in two modules, one per language (3.12): Hebrew in
 * insightsHe.ts, English in insightsEn.ts. A page loads only its own
 * language's text; with every article in English too, one module had grown
 * past the chunk budget, and an English reader downloaded the Hebrew library.
 *
 * Which slugs exist in each language comes from the file names, read at
 * build time (insightSlugs.ts): that is all a page needs to know about the
 * other language, for hreflang and the language link.
 *
 * English versions (2.12) are in content/en/insights under the Hebrew
 * article's slug, so a pair shares one name: /insights/<slug>/ and
 * /en/insights/<slug>/. An English file whose slug has no Hebrew article is
 * allowed, and simply has no pair.
 */
const heSlugs = new Set(__INSIGHT_SLUGS__.he);
const enSlugs = new Set(__INSIGHT_SLUGS__.en);

export type InsightLang = "he" | "en";

function parseFrontmatter(raw: string): {
  data: Record<string, string>;
  body: string;
} {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: raw };
  const data: Record<string, string> = {};
  for (const line of m[1].split(/\r?\n/)) {
    const idx = line.indexOf(":");
    if (idx > 0) {
      const key = line.slice(0, idx).trim();
      let value = line.slice(idx + 1).trim();
      // Strip a single pair of wrapping quotes (used when a value contains ":").
      if (
        value.length >= 2 &&
        ((value.startsWith('"') && value.endsWith('"')) ||
          (value.startsWith("'") && value.endsWith("'")))
      ) {
        value = value.slice(1, -1);
      }
      data[key] = value;
    }
  }
  return { data, body: m[2].trim() };
}

export function load(files: Record<string, string>): Insight[] {
  return Object.entries(files)
    .map(([path, raw]) => {
      const slug = path.split("/").pop()!.replace(/\.md$/, "");
      const { data, body } = parseFrontmatter(raw);
      return {
        slug,
        title: data.title || slug,
        description: data.description || "",
        seoTitle: data.seoTitle || undefined,
        subtitle: data.subtitle,
        date: data.date || "",
        updated: data.updated || undefined,
        section: data.section || undefined,
        order: data.order ? Number(data.order) : undefined,
        html: body,
        step: data.step === "sentence" ? ("sentence" as const) : undefined,
        listed: data.listed !== "no",
      };
    })
    // Newest first. An article with no date is treated as most-recent (it was
    // just added) rather than oldest, so a freshly-published piece isn't buried
    // at the bottom while awaiting its real date — and no false date is shown.
    .sort((a, b) => {
      const da = a.date || "9999-12-31";
      const db = b.date || "9999-12-31";
      return da < db ? 1 : da > db ? -1 : 0;
    });
}

/**
 * The articles an index section shows, in the order it shows them. The index
 * pages render from this, and so does their JSON-LD, so the structured data
 * cannot list an article the page does not show.
 */
export function articlesIn(sectionId: string, list: Insight[]): Insight[] {
  return list
    .filter((a) => a.section === sectionId)
    .sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
}

/**
 * The sections of /insights, in the order the page shows them. Kept here and
 * not read from the sections' own files, so an article page does not load
 * every section's text to learn five ids (insightSections.test.ts holds the
 * two in step).
 */
export const SECTION_ORDER: readonly string[] = ["bidul", "offer", "pricing", "outreach", "howto"];

/**
 * The two articles at the foot of an article (31.12): the next two in the
 * library's order, section after section, going round from the last to the
 * first. An article that is in no section gets the first two.
 *
 * Until then every article showed the two newest. Three articles were linked
 * from the index page alone, and the two newest were linked from all the
 * others (scripts/seo-check.mjs, links-inbound). Going round the library, each
 * article is reached from the two before it, and the reader is handed the
 * next question, not the latest date.
 */
export function nextInLibrary(article: Insight, list: Insight[], count = 2): Insight[] {
  const row = SECTION_ORDER.flatMap((id) => articlesIn(id, list)).filter((a) => a.listed);
  const at = row.findIndex((a) => a.slug === article.slug);
  const after = at < 0 ? row : [...row.slice(at + 1), ...row.slice(0, at)];
  return after.slice(0, count);
}

/**
 * The JSON-LD of an articles index (11.12): a CollectionPage whose ItemList is
 * every article the page shows, section by section. Until then /insights/
 * carried only the site-wide nodes, so a machine reading it saw a page with no
 * stated contents.
 */
export function insightsIndexLd(opts: {
  lang: InsightLang;
  name: string;
  description: string;
  sections: { id: string }[];
  list: Insight[];
}) {
  const origin = "https://corsys.co.il";
  const shown = opts.sections.flatMap((s) => articlesIn(s.id, opts.list));
  const url = `${origin}${opts.lang === "en" ? "/en/insights/" : "/insights/"}`;
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: opts.name,
    description: opts.description,
    url,
    inLanguage: opts.lang,
    isPartOf: { "@id": `${origin}/#website` },
    author: { "@id": `${origin}/#person` },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: shown.length,
      itemListElement: shown.map((a, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${origin}${insightPath(a.slug, opts.lang)}`,
        name: a.title,
      })),
    },
  };
}

/**
 * The address of an article in one language, in the form the host serves: with
 * the closing slash. A link without it works, but only through a redirect.
 */
export function insightPath(slug: string, lang: InsightLang): string {
  return lang === "en" ? `/en/insights/${slug}/` : `/insights/${slug}/`;
}

/**
 * Both addresses of an article that exists in both languages, for hreflang and
 * the language link. Null when it exists in one language only.
 */
export function insightPair(slug: string): { he: string; en: string } | null {
  if (!heSlugs.has(slug) || !enSlugs.has(slug)) return null;
  return { he: `/insights/${slug}/`, en: `/en/insights/${slug}/` };
}

/**
 * Formats an ISO date as a long date in the page's language: "12 ביולי 2026",
 * or "July 12, 2026" on an English page.
 */
export function formatDate(iso: string, lang: InsightLang = "he"): string {
  if (!iso) return "";
  const d = new Date(iso + "T00:00:00");
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(lang === "en" ? "en-US" : "he-IL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
