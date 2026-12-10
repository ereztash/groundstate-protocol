import { Reveal } from "@/components/landing/Reveal";
import { GLOSSARY_SLUG, glossaryTerms, insightPath, type Insight, type InsightLang } from "@/lib/insights";

/**
 * The second index of /insights and /en/insights (11.12): every term the
 * glossary defines, in its alphabetical order, each a link to its definition.
 * Erez asked for "another index, so it is even more accessible" next to the
 * one by question. The links are plain anchors, not router links: the app does
 * not scroll to a hash after a route change, and a full load of the
 * prerendered glossary lands on the term.
 */
const TEXT = {
  he: {
    title: "לפי מונח: מילון המונחים",
    subtitle: "הגדרה קצרה לכל מונח שחוזר במאמרים, וקישור למאמר שמסביר אותו.",
    label: "המונחים, לפי סדר האלף-בית",
  },
  en: {
    title: "By term: the glossary",
    subtitle: "A short definition of each term that comes up in the articles, with a link to the article that explains it.",
    label: "The terms, in alphabetical order",
  },
};

const GlossaryIndex = ({ lang, list }: { lang: InsightLang; list: Insight[] }) => {
  const terms = glossaryTerms(list);
  if (terms.length === 0) return null;
  const page = `${insightPath(GLOSSARY_SLUG, lang)}/`;
  const t = TEXT[lang];
  return (
    <section id="terms" aria-labelledby="terms-title" className="mt-16 scroll-mt-20">
      <Reveal className="max-w-2xl">
        <h2 id="terms-title" className="cor-title text-foreground">
          {t.title}
        </h2>
        <p className="mt-3 text-foreground">{t.subtitle}</p>
      </Reveal>
      <ul aria-label={t.label} className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-base">
        {terms.map((term) => (
          <li key={term.id}>
            <a href={`${page}#${term.id}`} className="ld-link">
              {term.term}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default GlossaryIndex;
