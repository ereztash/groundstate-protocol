import { Link } from "react-router-dom";
import { Reveal, RevealItem, RevealStagger } from "@/components/landing/Reveal";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { usePageLanguage } from "@/hooks/useHomeLanguage";
import { insightsEn, formatDate } from "@/lib/insights";
import { ArrowRight } from "lucide-react";

/** The Hebrew library is the other side of this page. */
const PAIR = { he: "/insights/", en: "/en/insights/" };

/**
 * /en/insights, the English articles (2.12). Only some articles have an
 * English version, so this is one plain list, and it says that the rest are
 * in Hebrew rather than letting the reader think this is all there is.
 */
const InsightsIndexEn = () => {
  useDocumentMeta({
    title: "Articles, COR-SYS | Erez Tal-Shir",
    description:
      "Articles for freelancers on business differentiation, value propositions and pricing a service, from the method Erez Tal-Shir uses with clients.",
    path: "/en/insights",
  });
  usePageLanguage("en", PAIR);

  const articles = insightsEn.filter((a) => a.listed);

  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
      <a href="#insights-main" className="skip-to-content">
        Skip to content
      </a>

      <SiteHeader lang="en" otherTo="/insights" />

      <main id="insights-main" dir="ltr" className="mx-auto max-w-4xl px-6 pt-28 pb-16 md:pt-36">
        <Reveal className="max-w-2xl">
          <p className="cor-overline-he">Articles</p>
          <h1 className="cor-display mt-4 text-foreground">
            What you know, in the words your clients use
          </h1>
          <p className="cor-body-lg mt-4 text-foreground">
            Articles for freelancers on differentiation, the offer and the price.
            A few of them are in English; the rest are{" "}
            <Link to="/insights" lang="he" hrefLang="he" className="ld-link">
              in Hebrew
            </Link>
            .
          </p>
        </Reveal>

        <RevealStagger className="mt-12 grid gap-6 sm:grid-cols-2" as="ul">
          {articles.map((a) => (
            <RevealItem key={a.slug} as="li">
              <Link
                to={`/en/insights/${a.slug}`}
                className="cor-card group flex h-full flex-col p-6 md:p-7"
              >
                {a.date && (
                  <time
                    dateTime={a.date}
                    className="text-xs font-semibold tracking-wide text-muted-foreground"
                  >
                    {formatDate(a.date, "en")}
                  </time>
                )}
                <h2 className="cor-heading mt-2 text-foreground group-hover:text-primary">
                  {a.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-foreground">{a.description}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                  Read
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            </RevealItem>
          ))}
        </RevealStagger>
      </main>

      <SiteFooter lang="en" callLine={false} />
    </div>
  );
};

export default InsightsIndexEn;
