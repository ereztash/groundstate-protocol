import { Link, useParams } from "react-router-dom";
import { marked } from "marked";
import { Reveal } from "@/components/landing/Reveal";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ProofStrip from "@/components/ProofStrip";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { getInsight, insights, formatDate } from "@/lib/insights";
import { whatsappUrl } from "@/lib/contact";
import { trackCtaClick } from "@/lib/analytics";
import { WhatsAppIcon } from "@/components/brand/SocialIcons";
import { ArrowLeft } from "lucide-react";

const SITE_ORIGIN = "https://corsys.co.il";

/**
 * /insights/:slug — a single article. The markdown body is rendered to HTML
 * (marked) inside a Tailwind `prose` container styled to the brand. Per-article
 * <title>/description/canonical come from useDocumentMeta, and an Article
 * JSON-LD block is rendered inline so the prerenderer bakes it into the static
 * HTML for search + AI engines. Ends in the single site CTA.
 */
const InsightArticle = () => {
  const { slug } = useParams();
  const article = getInsight(slug);

  useDocumentMeta({
    title: article
      ? `${article.title} | COR-SYS`
      : "מאמר לא נמצא | COR-SYS",
    description: article?.description,
    path: article ? `/insights/${article.slug}` : "/insights",
  });

  if (!article) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center" dir="rtl">
        <p className="cor-title text-foreground">המאמר לא נמצא</p>
        <Link to="/insights" className="text-link">
          חזרה לכל התובנות
        </Link>
      </div>
    );
  }

  const html = marked.parse(article.body, { async: false }) as string;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    // Only emit datePublished when we actually have one — an empty string is
    // invalid structured data. (Undated articles simply omit it.)
    ...(article.date ? { datePublished: article.date } : {}),
    ...(article.updated ? { dateModified: article.updated } : {}),
    inLanguage: "he",
    author: { "@type": "Person", name: "ארז טל-שיר" },
    publisher: { "@type": "Person", name: "ארז טל-שיר" },
    mainEntityOfPage: `${SITE_ORIGIN}/insights/${article.slug}/`,
  };

  // Breadcrumb trail (בית › תובנות › <article>) so Google can render a
  // breadcrumb in the result instead of a bare URL — better SERP presence.
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "בית", item: `${SITE_ORIGIN}/` },
      { "@type": "ListItem", position: 2, name: "תובנות", item: `${SITE_ORIGIN}/insights/` },
      {
        "@type": "ListItem",
        position: 3,
        name: article.title,
        item: `${SITE_ORIGIN}/insights/${article.slug}/`,
      },
    ],
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
      <a href="#article-main" className="skip-to-content">
        דילוג לתוכן
      </a>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <SiteHeader />

      <main id="article-main" dir="rtl" className="mx-auto max-w-3xl px-6 pt-28 pb-16 md:pt-36">
        <Reveal as="article">
          <p className="cor-overline-he">תובנה</p>
          <h1 className="cor-display mt-4 text-foreground">{article.title}</h1>
          {article.subtitle && (
            <p className="cor-body-lg mt-4 text-muted-foreground">{article.subtitle}</p>
          )}
          <p className="mt-4 text-sm text-muted-foreground">
            <span>ארז טל-שיר</span>
            {article.date && (
              <>
                <span aria-hidden="true"> · </span>
                <time dateTime={article.date}>{formatDate(article.date)}</time>
              </>
            )}
            {article.updated && (
              <>
                <span aria-hidden="true"> · </span>
                <span>
                  עודכן ב-<time dateTime={article.updated}>{formatDate(article.updated)}</time>
                </span>
              </>
            )}
          </p>

          <div className="hairline my-8" />

          <div
            className="prose prose-lg max-w-none prose-headings:font-heading prose-headings:text-foreground prose-headings:tracking-tight prose-p:text-foreground prose-p:leading-relaxed prose-strong:text-foreground prose-a:text-primary"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </Reveal>

        {/* A door page (2026-11-23) closes on its one small step, right after
            the text, while the reader still recognises themselves in it. The
            call box below is not shown there: the map of the sprint buyer found
            the brake sits before the first message, and the fear of paying for
            help is its own barrier, so the step is a sentence, not a call. */}
        {article.step === "sentence" && (
          <Reveal className="mt-14 rounded-xl border border-accent/25 bg-card/60 p-6 text-center md:p-8">
            {/* The answer is the result Erez promises (criterion 12), said once and with no price. */}
            <p className="text-sm leading-relaxed text-muted-foreground">
              בליווי של 30 יום אנחנו בונים יחד את המשפט, את המחיר ואת הפנייה הראשונה.
            </p>
            <p className="cor-heading mt-3 text-foreground">
              כתבו לי את המשפט שלכם, כמו שהוא היום
            </p>
            <p className="mt-3 text-sm leading-relaxed text-foreground">
              אחזיר לכם מה אני שומע בו, ומה חסר כדי שלקוח יגיד "זה בשבילי".
            </p>
            <a
              href={whatsappUrl("he", "sentence")}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackCtaClick(`whatsapp_door_${article.slug}`)}
              className="ld-cta mt-6"
            >
              <WhatsAppIcon className="h-5 w-5 shrink-0" />
              לכתוב בוואטסאפ
            </a>
          </Reveal>
        )}

        {/* Keep readers who aren't conversion-ready inside the library: up to
            two other articles (newest first) before the CTA dead-ends them. */}
        {insights.filter((i) => i.listed && i.slug !== article.slug).length > 0 && (
          <Reveal className="mt-14">
            <p className="cor-overline-he">עוד תובנות</p>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2">
              {insights
                .filter((i) => i.listed && i.slug !== article.slug)
                .slice(0, 2)
                .map((i) => (
                  <li key={i.slug}>
                    <Link
                      to={`/insights/${i.slug}`}
                      className="cor-card group flex h-full flex-col p-5"
                    >
                      <span className="cor-subheading text-foreground group-hover:text-primary">
                        {i.title}
                      </span>
                      <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                        לקריאה
                        <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1" aria-hidden="true" />
                      </span>
                    </Link>
                  </li>
                ))}
            </ul>
          </Reveal>
        )}

        {/* Single CTA — the whole site funnels to the fit call. */}
        {article.step !== "sentence" && (
        <Reveal className="mt-14 rounded-xl border border-accent/25 bg-card/60 p-6 text-center md:p-8">
          <p className="cor-heading text-foreground">
            רוצים לבדוק מאיפה נכון להתחיל?
          </p>
          {/* Aligned with the hero's description of the same call on
              2026-09-29. This block described it as a "מפת סנכרון" with an
              annual cost estimate, the hero as a fit assessment; one call,
              one description. */}
          <p className="mt-3 text-sm leading-relaxed text-foreground">
            שיחה בת 30 דקות, ללא עלות. בסופה הערכה מסודרת: מוקד החסימה, נקודת
            הפתיחה המומלצת, והאם קיימת התאמה לתוכנית.
          </p>
          <Link
            to="/#book"
            className="ld-cta mt-6"
          >
            לתיאום שיחת התאמה, 30 דקות, ללא תשלום
          </Link>
        </Reveal>
        )}

        <ProofStrip className="mt-14" />
      </main>

      <SiteFooter callLine={article.step !== "sentence"} />
    </div>
  );
};

export default InsightArticle;
