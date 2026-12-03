import EvidenceTag from "@/components/EvidenceTag";
import { claims } from "@/data/claims";
import { preRegistration as pre } from "@/data/preRegistration";
import { evidenceEn } from "@/data/en/protocol";
import type { EvidenceLevel } from "@/lib/evidence";
import SectionHead from "./SectionHead";

type Row = { label: string; value?: string; items?: readonly string[] };

/** Everything the section says, so /en/protocol (3.12) can pass the same in English. */
type Content = {
  head: string;
  title: string;
  intro: string;
  claims: ReadonlyArray<{
    id: string;
    label: string;
    statement: string;
    level: EvidenceLevel;
    entitlement: string;
  }>;
  rows: ReadonlyArray<Row>;
  threshold: { label: string; value: string };
  stamp: string;
  until: string;
  correctionsTitle: string;
  corrections: ReadonlyArray<readonly [string, string]>;
};

const HE: Content = {
  head: "מה נבדק, ומה עוד לא",
  title: "מה אני בודק.",
  intro: "אני עוד לא יכול להגיד לכם בוודאות שזה עובד, אז כתבתי כאן מראש מה אני בודק.",
  claims,
  rows: [pre.window, pre.measures, pre.cohort, pre.reporting],
  threshold: pre.failureThreshold,
  stamp: "בודקים",
  until: "עד",
  correctionsTitle: "מה תיקנתי בדרך",
  corrections: [
    ["22.07.2026", "פרסמתי כאן את שני המספרים הראשונים."],
    ["30.07.2026", "תיקנתי את ה-₪5,500: ההכנסה נרשמה בין מפגש 3 למפגש 4, לא אחרי הרצף. באותו יום פרסמתי מראש מה אני בודק, ומתי אגיד שזה לא עבד."],
    ["31.07.2026", "תיקנתי את יחס הערך לפי 3 עד 10, הטווח שנמצא ברישומים. הורדתי הבטחה על הפגישה הרביעית, כי בתמלולים ראיתי שהיא לא מתקיימת."],
    ["30.09.2026", "העברתי את הטענה על המבנה ל״דיווח שלי״, עד שאבדוק את המקור שלה."],
  ],
};

/**
 * The two figures the composition sets large, read out of the data rather than
 * re-typed: the threshold percentage and the end of the measurement window.
 * If either sentence is reworded so the pattern no longer matches, the large
 * figure simply does not render and the sentence still does.
 */
const figures = (t: Content) => ({
  threshold: t.threshold.value.match(/\d+%/)?.[0] ?? null,
  windowEnd: t.rows.map((r) => r.value ?? "").join(" ").match(/\d{2}\/\d{4}/)?.[0] ?? null,
});

/**
 * What has been checked, what has not, and the commitment to find out, on the
 * landing page.
 *
 * The rebuild moved ClaimsShelf and PreRegistration to /protocol. The
 * operator's site brief names the pre-registration as the one asset the site
 * can publish without asking anyone for anything, and the
 * one a competitor cannot copy without taking the same exposure; it also
 * requires the structural claim and the business caveat to appear together or
 * not at all. So both return here, in the page's own layout and without the
 * scroll reveal (the landing page hydrates, and a reveal that renders
 * differently under prerender would not). /protocol keeps its fuller versions.
 *
 * Nothing is softened: the failure threshold is shown whole, at full weight.
 *
 * A structure-teal grid on the sheet (2026-09-30): the brand's diagnostic
 * screen, for the one section that is a measurement record. It was charcoal
 * until the 30.9 pilot (see Day31Section). The threshold
 * figure is the section's copper, because it is the line that costs something
 * to say.
 */
const EvidenceSection = ({ lang = "he" }: { lang?: "he" | "en" }) => {
  const t = lang === "en" ? evidenceEn : HE;
  const { threshold: THRESHOLD, windowEnd: WINDOW_END } = figures(t);
  return (
    <section
      id="evidence"
      dir={lang === "en" ? "ltr" : "rtl"}
      aria-labelledby="evidence-title"
      className="ld-section ld-band-sheet cor-blueprint border-y border-foreground/10"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="max-w-2xl">
          <SectionHead label={t.head} />
          <h2 id="evidence-title" className="cor-title mt-4 text-foreground">
            {t.title}
          </h2>
          <p className="cor-body-lg mt-5 text-foreground">{t.intro}</p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {t.claims.map((c) => (
            <div key={c.id} className="flex flex-col border border-border bg-card/85 p-6 sm:p-7">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-bold text-muted-foreground">
                  {c.label}
                </p>
                <EvidenceTag level={c.level} lang={lang} />
              </div>
              <p className="mt-3 leading-relaxed text-foreground">{c.statement}</p>
              <p className="mt-auto border-t border-border pt-4 text-sm leading-relaxed text-muted-foreground">
                {c.entitlement}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:gap-12">
          <dl className="divide-y divide-border border-y border-border">
            {t.rows.map((row) => (
              <div key={row.label} className="grid gap-1 py-4 sm:grid-cols-[9rem_1fr] sm:gap-6">
                <dt className="text-xs font-bold text-primary">
                  {row.label}
                </dt>
                <dd className="leading-relaxed text-foreground">
                  {row.items ? (
                    <ul className="space-y-1">
                      {row.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  ) : (
                    row.value
                  )}
                </dd>
              </div>
            ))}
          </dl>

          {/* The threshold stands apart at full weight: the one line a reader
              would most want softened, and the only one that costs anything to
              say. */}
          <div className="relative self-start border border-border border-s-4 border-s-signal bg-card p-6 pt-8 sm:p-7 sm:pt-9">
            {WINDOW_END && (
              <span className="ld-stamp absolute -top-5 end-5 bg-card text-xs" aria-hidden="true">
                <span>{t.stamp}</span>
                <span className="font-heading text-sm">
                  {t.until} {WINDOW_END}
                </span>
              </span>
            )}
            <p className="text-xs font-bold text-accent">
              {t.threshold.label}
            </p>
            {THRESHOLD && (
              <p
                className="mt-2 font-heading text-[3.25rem] font-black leading-none text-signal"
                aria-hidden="true"
              >
                <span dir="ltr">{THRESHOLD}</span>
              </p>
            )}
            <p className="mt-3 text-xl font-bold leading-snug text-foreground">
              {t.threshold.value}
            </p>
          </div>
        </div>

        <div className="mt-12 max-w-3xl">
          <h3 className="font-heading text-xl font-black text-foreground">{t.correctionsTitle}</h3>
          <ol className="mt-4 text-sm leading-relaxed">
            {t.corrections.map(([d, line]) => (
              <li key={d} className="grid grid-cols-[6.5rem_1fr] gap-4 border-t border-foreground/15 py-3">
                <span className="font-semibold tabular-nums text-muted-foreground">{d}</span>
                <span className="text-foreground">{line}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

export default EvidenceSection;
