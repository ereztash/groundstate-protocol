import { useEffect } from "react";

const SITE_ORIGIN = "https://corsys.co.il";

/** The two addresses of a page that exists in both languages. */
export type LanguagePair = { he: string; en: string };

/** The two home pages are translations of each other. */
const HOME_PAIR: LanguagePair = { he: "/", en: "/en/" };

/**
 * The site's pages that exist in both languages (3.12, the whole site in
 * English), besides the articles, which pair by slug in insights.ts: /x/ in
 * Hebrew is /en/x/ in English, and "" is the home page. Each such page passes
 * pairOf(its name) to usePageLanguage, and otherOf(that pair) to the header
 * and footer as their language link. A type, not a list: a mapping from any
 * pathname would ship in the initial payload, which holds a ceiling. A name is
 * added together with its English page, never before it: the language link on
 * the Hebrew page would open a page that does not exist.
 */
export type PairedPage =
  | ""
  | "insights"
  | "protocol"
  | "about"
  | "privacy"
  | "accessibility"
  | "bidul"
  | "bidul/prompt";

export const pairOf = (page: PairedPage): LanguagePair =>
  page ? { he: `/${page}/`, en: `/en/${page}/` } : HOME_PAIR;

/** The address of the same page in the other language. */
export const otherOf = (pair: LanguagePair, lang: "he" | "en"): string =>
  lang === "he" ? pair.en : pair.he;

/**
 * While a page is mounted: the document's language and direction, its
 * og:locale, and, for a page that exists in both languages, hreflang links to
 * both versions. Prerender serialises the DOM after this runs, so an English
 * page ships as <html lang="en" dir="ltr"> before any script, and search
 * engines see the pair from either side.
 *
 * `pair` null: the page has no translation, so no hreflang links, only the
 * language and direction (an English article with no Hebrew version, 2.12).
 * Hebrew pages without a pair need no call at all; Hebrew is the default.
 *
 * Links are upserted, not appended: the Hebrew home page hydrates over
 * prerendered HTML that already carries them. On the way out everything goes
 * back to the site's default, Hebrew, rather than to what was there on
 * arrival: a visitor who lands on /en/ arrives on a document that is already
 * English, and most other pages are Hebrew.
 */
export function usePageLanguage(lang: "he" | "en", pair: LanguagePair | null): void {
  const he = pair?.he ?? null;
  const en = pair?.en ?? null;
  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === "en" ? "ltr" : "rtl";

    const links: HTMLLinkElement[] = [];
    if (he && en) {
      const alternates: ReadonlyArray<readonly [string, string]> = [
        ["he", he],
        ["en", en],
        ["x-default", he],
      ];
      for (const [hreflang, path] of alternates) {
        let el = document.head.querySelector<HTMLLinkElement>(
          `link[rel="alternate"][hreflang="${hreflang}"]`
        );
        if (!el) {
          el = document.createElement("link");
          el.rel = "alternate";
          el.hreflang = hreflang;
          document.head.appendChild(el);
        }
        el.href = SITE_ORIGIN + path;
        links.push(el);
      }
    }

    const locale = document.head.querySelector('meta[property="og:locale"]');
    locale?.setAttribute("content", lang === "en" ? "en_US" : "he_IL");

    return () => {
      root.lang = "he";
      root.dir = "rtl";
      for (const el of links) el.remove();
      locale?.setAttribute("content", "he_IL");
    };
  }, [lang, he, en]);
}

/** The home pages: Hebrew at /, English at /en/. */
export function useHomeLanguage(lang: "he" | "en"): void {
  usePageLanguage(lang, HOME_PAIR);
}
