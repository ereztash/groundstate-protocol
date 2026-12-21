import { Link } from "react-router-dom";
import { Reveal, RevealItem, RevealStagger } from "@/components/landing/Reveal";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { pairOf, usePageLanguage } from "@/hooks/useHomeLanguage";
import { articlesIn, formatDate, insightsIndexLd } from "@/lib/insights";
import { insightsEn } from "@/lib/insightsEn";
import { insightSectionsEn } from "@/data/insightSectionsEn";
import GlossaryIndex from "@/components/GlossaryIndex";
import { ArrowRight } from "lucide-react";

/**
 * /en/insights, the English articles (2.12). Since 3.12 every listed Hebrew
 * article but one has an English version, so the page takes the Hebrew
 * library's shape: four open sections by the reader's question (28.11), and
 * the full examples after them (8.12), with
 * a row of anchor links under the intro. The one left in Hebrew is a client's
 * case, whose consent covers the Hebrew page.
 */
const DESCRIPTION =
  "Articles for freelancers on business differentiation, the value proposition, pricing a service and reaching clients, from the method Erez Tal-Shir uses with clients.";

// The list of articles as structured data, built from what the page renders.
const LIST_LD = insightsIndexLd({
  lang: "en",
  name: "Articles, COR-SYS",
  description: DESCRIPTION,
  sections: insightSectionsEn,
  list: insightsEn,
});

const InsightsIndexEn = () => {
  useDocumentMeta({
    title: "Articles, COR-SYS | Erez Tal-Shir",
    description: DESCRIPTION,
    path: "/en/insights",
  });
  usePageLanguage("en", pairOf("insights"));

  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
      <a href="#insights-main" className="skip-to-content">
        Skip to content
      </a>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(LIST_LD) }} />

      <SiteHeader lang="en" otherTo="/insights" />

      <main id="insights-main" dir="ltr" className="mx-auto max-w-4xl px-6 pt-28 pb-16 md:pt-36">
        <Reveal className="max-w-2xl">
          <p className="cor-overline-he">Articles</p>
          <h1 className="cor-display mt-4 text-foreground">
            What you know, in the words your clients use
          </h1>
          <p className="cor-body-lg mt-4 text-foreground">
            Articles for freelancers on differentiation, the offer, the price and reaching clients, from the
            method of COR-SYS.
          </p>
          <nav aria-label="Articles by question" className="mt-8">
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-base">
              {insightSectionsEn.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="ld-link">
                    {s.question}
                  </a>
                </li>
              ))}
              <li>
                <a href="#terms" className="ld-link">
                  By term
                </a>
              </li>
            </ul>
          </nav>
        </Reveal>

        {insightSectionsEn.map((s) => {
          const articles = articlesIn(s.id, insightsEn);
          return (
            <section
              key={s.id}
              id={s.id}
              aria-labelledby={`${s.id}-title`}
              className="mt-16 scroll-mt-20"
            >
              <Reveal className="max-w-2xl">
                <h2 id={`${s.id}-title`} className="cor-title text-foreground">
                  {s.title}
                </h2>
                <p className="mt-4 text-foreground">{s.subtitle}</p>
              </Reveal>

              <RevealStagger className="mt-8 grid gap-6 sm:grid-cols-2" as="ul">
                {articles.map((a) => (
                  <RevealItem key={a.slug} as="li">
                    <Link
                      to={`/en/insights/${a.slug}`}
                      className="cor-card group flex h-full flex-col p-6 md:p-8"
                    >
                      {a.date && (
                        <time
                          dateTime={a.date}
                          className="text-xs font-semibold tracking-wide text-muted-foreground"
                        >
                          {formatDate(a.date, "en")}
                        </time>
                      )}
                      <h3 className="cor-heading mt-2 text-foreground group-hover:text-primary">
                        {a.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-foreground">{a.description}</p>
                      <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary">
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

              {s.more && (
                <p className="mt-6 text-sm text-foreground">
                  {s.more.question}{" "}
                  <a href={s.more.to} className="ld-link group inline-flex items-center gap-2 whitespace-nowrap">
                    {s.more.label}
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </a>
                </p>
              )}
            </section>
          );
        })}

        <GlossaryIndex lang="en" list={insightsEn} />
      </main>

      <SiteFooter lang="en" callLine={false} otherTo="/insights" />
    </div>
  );
};

export default InsightsIndexEn;
