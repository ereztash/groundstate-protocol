import { Link, useParams } from "react-router-dom";
import { Reveal } from "@/components/landing/Reveal";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ProofStrip from "@/components/ProofStrip";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { usePageLanguage } from "@/hooks/useHomeLanguage";
import { insightPair, insightPath, formatDate, nextInLibrary, type Insight, type InsightLang } from "@/lib/insights";
import { israelDay } from "@/lib/israelDay";
import { pageTitle } from "@/lib/pageTitle";
import { whatsappUrl } from "@/lib/contact";
import { trackCtaClick } from "@/lib/analytics";
import { WhatsAppIcon } from "@/components/brand/SocialIcons";
import { ArrowLeft, ArrowRight } from "lucide-react";
import "./article.css";
import QuoteBuilder from "@/components/QuoteBuilder";
import { articleParts } from "@/lib/articleParts";

const SITE_ORIGIN = "https://corsys.co.il";

/** The article's text, styled to the brand; each part of a text cut by a tool wears it. */
const PROSE =
  "prose prose-lg max-w-none text-foreground prose-headings:font-heading prose-headings:text-foreground prose-headings:tracking-tight prose-p:text-foreground prose-p:leading-relaxed prose-strong:text-foreground prose-a:text-primary";

/**
 * The page's words in each language. English (2.12) is for the articles that
 * AI engines draw on when they answer method questions; see the site way,
 * criterion 7. The English door says what the Hebrew one says, with no word
 * on payment either.
 */
const T = {
  he: {
    notFoundTitle: "מאמר לא נמצא | COR-SYS",
    notFound: "המאמר לא נמצא",
    backToAll: "חזרה לכל התובנות",
    skip: "דילוג לתוכן",
    author: "ארז טל-שיר",
    home: "בית",
    index: "תובנות",
    overline: "תובנה",
    updated: "עודכן ב-",
    doorResult: "בליווי של 30 יום אנחנו בונים יחד את המשפט, את המחיר ואת הפנייה הראשונה.",
    doorAsk: "כתבו לי את המשפט שלכם, כמו שהוא היום",
    doorPromise: 'אחזיר לכם מה אני שומע בו, ומה חסר כדי שלקוח יגיד "זה בשבילי".',
    doorButton: "לכתוב בוואטסאפ",
    more: "עוד תובנות",
    read: "לקריאה",
  },
  en: {
    notFoundTitle: "Article not found | COR-SYS",
    notFound: "Article not found",
    backToAll: "Back to all articles",
    skip: "Skip to content",
    author: "Erez Tal-Shir",
    home: "Home",
    index: "Articles",
    overline: "Insight",
    updated: "Updated ",
    doorResult:
      "Over 30 days, we build three things together: the sentence, the price, and the first message to a potential client.",
    doorAsk: "Send me your sentence, as it is today",
    doorPromise:
      'I will tell you what I hear in it, and what is missing for a client to say "this is for me".',
    doorButton: "Write on WhatsApp",
    more: "More articles",
    read: "Read",
  },
} as const;

/**
 * /insights/:slug, and /en/insights/:slug with `lang="en"` (2.12). The
 * body arrives as HTML, rendered from the markdown when the site is built
 * (articleHtml.ts, 6.12), inside a Tailwind `prose` container styled to the
 * brand. Per-article <title>/description/canonical
 * come from useDocumentMeta, and an Article JSON-LD block is rendered inline so
 * the prerenderer bakes it into the static HTML for search + AI engines. An
 * article that exists in both languages carries hreflang links to both, and
 * the header's language link goes to the same article in the other language.
 */
/**
 * `list` is the articles of the page's language, passed by the route wrapper
 * (InsightArticleHe, InsightArticleEn), so the page loads only that
 * language's text (3.12).
 */
const InsightArticle = ({ lang, list }: { lang: InsightLang; list: Insight[] }) => {
  const { slug } = useParams();
  const article = list.find((i) => i.slug === slug);
  const t = T[lang];
  const en = lang === "en";
  const dir = en ? "ltr" : "rtl";
  const indexPath = en ? "/en/insights/" : "/insights/";
  const pair = article ? insightPair(article.slug) : null;
  const Arrow = en ? ArrowRight : ArrowLeft;

  useDocumentMeta({
    // The tab and the search result: the title, cut short where it is set,
    // with the site's name when both fit (pageTitle). The share card keeps
    // the full title, as before.
    title: article ? pageTitle(article.seoTitle ?? article.title) : t.notFoundTitle,
    ogTitle: article ? `${article.title} | COR-SYS` : undefined,
    description: article?.description,
    path: article ? insightPath(article.slug, lang) : indexPath,
  });
  // Language, direction and hreflang. A Hebrew article with no English
  // version keeps the site's defaults, as before.
  usePageLanguage(lang, pair);

  if (!article) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center" dir={dir}>
        <p className="cor-title text-foreground">{t.notFound}</p>
        <Link to={indexPath} className="text-link">
          {t.backToAll}
        </Link>
      </div>
    );
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    // Only emit datePublished when we actually have one — an empty string is
    // invalid structured data. (Undated articles simply omit it.) Each date
    // carries Israel's offset (31.12): Google asks for a time zone, and all 29
    // articles went out with a bare day. An article that was never revised was
    // last changed the day it was published.
    ...(article.date ? { datePublished: israelDay(article.date) } : {}),
    ...(article.updated || article.date ? { dateModified: israelDay(article.updated ?? article.date) } : {}),
    // The page's share image. Google's Article rules ask for one, and no
    // article named any (31.12).
    image: `${SITE_ORIGIN}/og-image.png`,
    inLanguage: lang,
    // The same person as the site-wide Person node (index.html, @id #person),
    // which carries the LinkedIn profile. With a name alone, an engine sees an
    // author it cannot tie to anyone (11.12).
    author: { "@type": "Person", "@id": `${SITE_ORIGIN}/#person`, name: t.author },
    publisher: { "@type": "Person", "@id": `${SITE_ORIGIN}/#person`, name: t.author },
    mainEntityOfPage: `${SITE_ORIGIN}${insightPath(article.slug, lang)}`,
  };

  // Breadcrumb trail (בית › תובנות › <article>) so Google can render a
  // breadcrumb in the result instead of a bare URL — better SERP presence.
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: t.home, item: `${SITE_ORIGIN}${en ? "/en/" : "/"}` },
      { "@type": "ListItem", position: 2, name: t.index, item: `${SITE_ORIGIN}${indexPath}` },
      {
        "@type": "ListItem",
        position: 3,
        name: article.title,
        item: `${SITE_ORIGIN}${insightPath(article.slug, lang)}`,
      },
    ],
  };

  // The same article in the other language, for the header's language link.
  const otherTo = pair ? (en ? pair.he : pair.en) : undefined;
  const others = nextInLibrary(article, list);

  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
      <a href="#article-main" className="skip-to-content">
        {t.skip}
      </a>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <SiteHeader lang={lang} otherTo={otherTo} />

      <main id="article-main" dir={dir} className="mx-auto max-w-3xl px-6 pt-28 pb-16 md:pt-36">
        <Reveal as="article">
          <p className="cor-overline-he">{t.overline}</p>
          <h1 className="cor-display mt-4 text-foreground">{article.title}</h1>
          {article.subtitle && (
            <p className="cor-body-lg mt-4 text-muted-foreground">{article.subtitle}</p>
          )}
          <p className="mt-4 text-sm text-muted-foreground">
            <span>{t.author}</span>
            {article.date && (
              <>
                <span aria-hidden="true"> · </span>
                <time dateTime={article.date}>{formatDate(article.date, lang)}</time>
              </>
            )}
            {article.updated && (
              <>
                <span aria-hidden="true"> · </span>
                <span>
                  {t.updated}
                  <time dateTime={article.updated}>{formatDate(article.updated, lang)}</time>
                </span>
              </>
            )}
          </p>

          <div className="hairline my-8" />

          {/* The text, and a tool where the markdown marks one (articleParts, 31.12). */}
          {articleParts(article.html).map((part, i) =>
            "tool" in part ? (
              <div key={i} className={PROSE}>
                {part.tool === "quote" && <QuoteBuilder />}
              </div>
            ) : (
              <div key={i} className={PROSE} dangerouslySetInnerHTML={{ __html: part.html }} />
            ),
          )}
        </Reveal>

        {/* A door page (2026-11-23) closes on its one small step, right after
            the text, while the reader still recognises themselves in it. The
            call box below is not shown there: the map of the sprint buyer found
            the brake sits before the first message, and the fear of paying for
            help is its own barrier, so the step is a sentence, not a call. */}
        {article.step === "sentence" && (
          <Reveal className="mt-14 rounded-xl border border-accent/25 bg-card/60 p-6 text-center md:p-8">
            {/* The answer is the result Erez promises (criterion 12), said once and with no price. */}
            <p className="text-sm leading-relaxed text-muted-foreground">{t.doorResult}</p>
            <p className="cor-heading mt-3 text-foreground">{t.doorAsk}</p>
            <p className="mt-3 text-sm leading-relaxed text-foreground">{t.doorPromise}</p>
            <a
              href={whatsappUrl(lang, "sentence")}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackCtaClick(`whatsapp_door_${en ? "en_" : ""}${article.slug}`)}
              className="ld-cta mt-6"
            >
              <WhatsAppIcon className="h-5 w-5 shrink-0" />
              {t.doorButton}
            </a>
          </Reveal>
        )}

        {/* Keep readers who aren't conversion-ready inside the library: the
            next two articles in its order (nextInLibrary), before the CTA
            dead-ends them. */}
        {others.length > 0 && (
          <Reveal className="mt-14">
            <p className="cor-overline-he">{t.more}</p>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2">
              {others.map((i) => (
                <li key={i.slug}>
                  <Link
                    to={insightPath(i.slug, lang)}
                    className="cor-card group flex h-full flex-col p-5"
                  >
                    <span className="cor-subheading text-foreground group-hover:text-primary">
                      {i.title}
                    </span>
                    <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                      {t.read}
                      <Arrow
                        className={`h-4 w-4 transition-transform duration-200 ${
                          en ? "group-hover:translate-x-1" : "group-hover:-translate-x-1"
                        }`}
                        aria-hidden="true"
                      />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
        )}

        {/* Single CTA — the whole site funnels to the fit call. Every English
            article is a door page (2.12, doorPagesEn.test.ts), so this box
            has no English version. */}
        {article.step !== "sentence" && !en && (
        <Reveal className="mt-14 rounded-xl border border-accent/25 bg-card/60 p-6 text-center md:p-8">
          <p className="cor-heading text-foreground">
            רוצים לבדוק מאיפה נכון להתחיל?
          </p>
          {/* Aligned with the hero's description of the same call on
              2026-09-29. This block described it as a "מפת סנכרון" with an
              annual cost estimate, the hero as a fit assessment; one call,
              one description. */}
          <p className="mt-3 text-sm leading-relaxed text-foreground">
            השיחה נמשכת 30 דקות. בסופה תקבלו הערכה מסודרת: מוקד החסימה, נקודת
            הפתיחה המומלצת, והאם קיימת התאמה לתוכנית.
          </p>
          <Link
            to="/#book"
            className="ld-cta mt-6"
          >
            לתיאום שיחת התאמה, 30 דקות
          </Link>
        </Reveal>
        )}

        {/* The proof strip is Hebrew: client names and their own words. */}
        {!en && <ProofStrip className="mt-14" />}
      </main>

      <SiteFooter lang={lang} callLine={article.step !== "sentence"} otherTo={otherTo} />
    </div>
  );
};

export default InsightArticle;
