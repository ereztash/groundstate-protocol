import { Link } from "react-router-dom";
import { Reveal, RevealItem, RevealStagger } from "@/components/landing/Reveal";
import CoherenceVisual from "@/components/experiential/CoherenceVisual";
import StageStepper from "@/components/StageStepper";
import StageFieldTrace from "@/components/experiential/StageFieldTrace";
import QuantifiedProof from "@/components/QuantifiedProof";
import ProofStrip from "@/components/ProofStrip";
import GuaranteeBand from "@/components/GuaranteeBand";
import EvidenceSection from "@/components/landing/EvidenceSection";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { outreachCount } from "@/data/sprint-stages";
import { activeGuarantee } from "@/data/guarantee";
import {
  exitCriteriaEn,
  guaranteeEn,
  inputsEn,
  pageEn,
  proofStripEn,
  stagesEn,
  stepperLabelsEn,
  transformationsEn,
} from "@/data/en/protocol";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { otherOf, pairOf, usePageLanguage } from "@/hooks/useHomeLanguage";

/**
 * /protocol — the methodology page. Rhythm: a dark charcoal hero and a dark
 * closing CTA bookend a light body, with a dark "why" section mid-page — so the
 * page reads with weight and contrast instead of one long light scroll. The four
 * stages live in an interactive stepper (StageStepper) to cut reading fatigue.
 *
 * Content from the knowledge-graph brief (section D). Reader-facing and
 * evidence-grounded: no client names, no unverified metrics.
 *
 * /en/protocol (3.12, the whole site in English) is the same page with
 * lang="en": every line comes from src/data/en/protocol.ts, which only this
 * page and the components it alone uses import, so the English text ships in
 * this chunk and not in the initial payload.
 */

const EXIT_CRITERIA: Record<string, string> = {
  "01": "אתם מנסחים את המשפט שוב, בעצמכם ובמילים שלכם.",
  "02": "אפשר לחזור על הצעת הערך שלכם במשפט אחד שלא דורש חינוך-שוק, וההצעה כוללת מדד שניתן להמיר לכסף או לזמן.",
  // Was: "מספר יוצא. לא אני נוקב בו — אתה. אני נותן השוואה חיצונית
  // בת-הצלבה, ואתה מחשב." That described a specific pricing mechanism — the
  // client computing the number from an external benchmark — as a certain
  // outcome of the stage. Per operator guidance 2026-07-30 that mechanism is
  // not currently anchored enough to promise. This states what the stage
  // produces instead of who arrives at the number.
  "03": "התמחור מנוסח בכתב, עם הרציונל לצידו, כך שאפשר להגיד אותו בקול בלי להסס, ולהסביר על מה הוא נשען.",
  // Was: "הפנייה הראשונה נשלחת בתוך הפגישה. לא תלוי בתגובה, תלוי בכך שיצאה
  // מהיד." That criterion is 🪦 in the graph: refuted twice on transcript
  // (`מפגש-4 הפעלה`, cross-check 2026-07-04, re-read 2026-07-28). In the field
  // the send slides to homework, to a fifth meeting, or does not happen — in
  // one extraction Erez says so in his own words. Promising it as the exit
  // criterion promises the one thing the transcripts show does not occur.
  // The replacement is what the graph records as actually happening (`S-ACQ`:
  // "הרצה מונחית בחדר") plus the goal `S2 ספרינט-הסנכרון` already holds: the
  // system removes the dependence on willpower to send, not the send itself.
  "04": "עוברים ביחד על הפנייה הראשונה בפגישה, עם ההכנה הכתובה שמאפשרת לה לצאת.",
};

// What goes into each stage — always the previous stage's output, which is
// the "כל שלב בונה את הבא" principle below made concrete and checkable.
const INPUTS: Record<string, string> = {
  "01": "חמישה סיפורים מקצועיים או רגעי שיא שכבר קיימים אצלכם, לא צריך לייצר חומר חדש.",
  "02": "הנרטיב משלב 1, ותגובות אמיתיות של לקוחות למה שהצעתם עד היום.",
  "03": "הצעת הערך ומילון הכאב משלב 2.",
  "04": "תיאור המוצר עם התמחור משלב 3.",
};

// One plain line per stage. Not a chain: four "from X we make Y" lines in a row
// read as generated (1.10 blind audit, round 4).
const TRANSFORMATIONS: Record<string, string> = {
  "01": "מחפשים בחמישה סיפורים מהעבודה שלכם את מה שחוזר, ומזה יוצא המשפט",
  "02": "את ההצעה כותבים מתוך מה שהלקוחות שלכם אומרים",
  "03": "בונים מוצר ושמים עליו מחיר",
  "04": `שולחים אותו ל-${outreachCount} אנשים שבחרתם`,
};

const PRINCIPLES = [
  {
    title: "אני מבקש מכם לנסח",
    body: "מהניסיון שלי, הדבר הכי גרוע שאני יכול לעשות זה להגיד לכם מה הייחודיות שלכם, כי זה משהו שאחר כך קשה לקחת עליו בעלות.",
  },
  {
    title: "הסדר חשוב",
    body: "בשביל שנוכל להגיע למחיר, אני רוצה לוודא קודם שיש הצעה ברורה, וההצעה נבנית מהסיפור שלכם.",
  },
  {
    title: "מה יש לכם ביד",
    body: "בסוף כל שלב יש תוצר בכתב שאפשר להשתמש בו כבר למחרת.",
  },
];

// The charcoal bands here paint their own background instead of wrapping in
// `.dark`, so the booking button kept the light page's ink and sat charcoal on
// charcoal (28.11). `cor-ink` (index.css) gives it the `.dark` button: clinical
// white with charcoal text, as on the home page's dark bands.
const DARK = "bg-[#1C1C2E] text-[hsl(var(--background))] cor-ink";

const HE_PAGE = {
  title: "המתודולוגיה, הפרוטוקול של COR-SYS | ארז טל-שיר",
  description:
    "איך עובד הרצף: שלב סינון ואז ארבעה שלבים בסדר קבוע, חילוץ, הבלטה, תרגום, הפעלה. למה מבנה מנצח אינטואיציה, ומה יוצא ביד בסוף כל שלב.",
  skip: "דילוג לתוכן",
  heroOverline: "המתודולוגיה",
  heroTitle: "הכל צריך להיכנס בתוך מבנה",
  heroBody:
    "החלקים הם מי שאתם, מה שאתם מציעים, המוצר והפנייה ללקוח. מה שאני רואה זה שכשהם לא מתחברים, הפוסטים וההצעות הולכים לכל מיני כיוונים.",
  cta: "לתיאום שיחת התאמה, 30 דקות, ללא תשלום",
  gateOverline: "לפני שמתחילים",
  gateTitle: "שלב 0, שיחת התאמה",
  gateBody:
    "שלושים דקות, ללא תשלום. אני שואל שתי שאלות. יש לכם כבר לקוחות? ויש משהו שאתם עושים אחרת, גם אם עוד לא ניסחתם אותו? אם התשובה לאחת מהן היא לא, אגיד לכם כבר בשיחה שהתהליך הזה עוד לא בשבילכם.",
  stagesOverline: "הרצף",
  stagesTitle: "ארבעה שלבים, תמיד באותו סדר",
  stagesScroll: "גללו למטה ותראו איך זה נבנה.",
  stagesClick: "לחצו על כל שלב כדי לראות את הפירוט שלו.",
  whyTitle: "למה אני עובד ככה",
  principles: PRINCIPLES,
  proofTitle: "הוכחה ועדויות לקוחות",
  guaranteeTitle: "האחריות",
  closingTitle: "לא בטוחים מאיפה להתחיל?",
  closingBody: "בשיחת ההתאמה נחליט ביחד מאיזה שלב מתחילים.",
};

type PageText = Omit<typeof HE_PAGE, "principles"> & {
  principles: ReadonlyArray<{ title: string; body: string }>;
};

/**
 * The guarantee on /en/protocol. GuaranteeBlock ships in the initial payload,
 * which holds a ceiling, so the English clause is set here in the same classes
 * rather than passed through it. Shown only while the Hebrew page shows the
 * signed wording it translates: with another variant it would be stale.
 */
const GuaranteeEn = () =>
  activeGuarantee()?.id === "signed-proposal" ? (
    <div dir="ltr" className="ld-sheet p-6 md:p-8">
      <p className="text-xs font-bold text-primary">{guaranteeEn.label}</p>
      <p className="mt-2 text-lg font-bold leading-relaxed text-foreground sm:text-xl sm:leading-relaxed">
        {guaranteeEn.clause}
      </p>
      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <div className="border-s-2 border-primary/40 ps-4">
          <p className="text-xs font-bold text-primary">{guaranteeEn.countsLabel}</p>
          <ul className="mt-2 space-y-2">
            {guaranteeEn.counts.map((c) => (
              <li key={c} className="text-sm leading-relaxed text-foreground">
                {c}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-muted-foreground">{guaranteeEn.countsNote}</p>
        </div>
        <div className="border-s-2 border-border ps-4">
          <p className="text-xs font-bold text-muted-foreground">
            {guaranteeEn.notGuaranteedLabel}
          </p>
          <ul className="mt-2 space-y-2">
            <li className="text-sm leading-relaxed text-foreground">
              {guaranteeEn.notGuaranteed}
            </li>
          </ul>
        </div>
      </div>
    </div>
  ) : null;

const Methodology = ({ lang = "he" }: { lang?: "he" | "en" }) => {
  const en = lang === "en";
  const t: PageText = en ? pageEn : HE_PAGE;
  const dir = en ? "ltr" : "rtl";
  const book = en ? "/en/#book" : "/#book";
  useDocumentMeta({
    title: t.title,
    description: t.description,
    path: en ? "/en/protocol" : "/protocol",
  });
  const pair = pairOf("protocol");
  usePageLanguage(lang, pair);

  // `overflow-x-clip` below, not `-hidden`: `hidden` on one axis makes the
  // other compute to `auto`, which turns the root into a scroll container and
  // silently breaks `position: sticky` inside it — which is what StageFieldTrace's
  // figure relies on. `clip` gives the same horizontal guard without creating
  // a scrollport.
  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      <a href="#protocol-main" className="skip-to-content">
        {t.skip}
      </a>

      <SiteHeader lang={lang} otherTo={otherOf(pair, lang)} />

      <main id="protocol-main">
        {/* Hero — dark. The rods glow; copper CTA pops. */}
        <section
          dir={dir}
          className={`relative overflow-hidden ${DARK} pt-28 pb-20 md:pt-36 md:pb-28`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(55% 45% at 30% 15%, hsl(var(--accent) / 0.16) 0%, transparent 70%)",
            }}
          />
          <div className="relative mx-auto grid max-w-5xl items-center gap-10 px-6 md:grid-cols-2 md:gap-12">
            <Reveal>
              <p className="text-xs font-semibold text-[#D39A62]">
                {t.heroOverline}
              </p>
              <h1 className="cor-display mt-4 text-[hsl(var(--background))]">
                {t.heroTitle}
              </h1>
              <p className="cor-body-lg mt-5 max-w-md text-[hsl(var(--background))]/75">
                {t.heroBody}
              </p>
              <div className="mt-8">
                <Link to={book} className="ld-cta">
                  {t.cta}
                </Link>
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <CoherenceVisual
                variant="dark"
                className="mx-auto aspect-[420/290] w-full max-w-md"
              />
            </Reveal>
          </div>
        </section>

        {/* Stage 0 — light, short. */}
        <section dir={dir} className="py-16 md:py-20" aria-labelledby="gate-title">
          <div className="mx-auto max-w-3xl px-6">
            <Reveal>
              <p className="cor-overline-he">{t.gateOverline}</p>
              <h2 id="gate-title" className="cor-title mt-2 text-foreground">
                {t.gateTitle}
              </h2>
              <p className="cor-body-lg mt-4 text-foreground">{t.gateBody}</p>
            </Reveal>
          </div>
        </section>

        {/* The four stages — interactive stepper (light). */}
        <section dir={dir} className="py-16 md:py-20" aria-labelledby="stages-title">
          <div className="mx-auto max-w-4xl px-6">
            <Reveal className="mb-8 max-w-2xl">
              <p className="cor-overline-he">{t.stagesOverline}</p>
              <h2 id="stages-title" className="cor-title mt-2 scroll-mt-20 text-foreground">
                {t.stagesTitle}
              </h2>
              <p className="mt-3 text-sm text-muted-foreground">{t.stagesScroll}</p>
            </Reveal>

            {/* The shape first, scroll-linked; the detail second, in the
                stepper. Both read the same four stages from stages.ts. */}
            <StageFieldTrace
              transformations={en ? transformationsEn : TRANSFORMATIONS}
              stages={en ? stagesEn : undefined}
              dir={dir}
              className="mb-16"
            />

            <Reveal delay={0.05}>
              <p className="mb-6 text-sm text-muted-foreground">{t.stagesClick}</p>
              <StageStepper
                exitCriteria={en ? exitCriteriaEn : EXIT_CRITERIA}
                inputs={en ? inputsEn : INPUTS}
                transformations={en ? transformationsEn : TRANSFORMATIONS}
                stages={en ? stagesEn : undefined}
                labels={en ? stepperLabelsEn : undefined}
                dir={dir}
              />
            </Reveal>
          </div>
        </section>

        {/* Why a protocol — dark, mid-page anchor. */}
        <section
          dir={dir}
          className={`${DARK} py-16 md:py-24`}
          aria-labelledby="why-title"
        >
          <div className="mx-auto max-w-4xl px-6">
            <Reveal className="max-w-2xl">
              <h2
                id="why-title"
                className="cor-title text-[hsl(var(--background))]"
              >
                {t.whyTitle}
              </h2>
            </Reveal>

            <RevealStagger className="mt-10 grid gap-8 md:grid-cols-3" as="ul">
              {t.principles.map((p) => (
                <RevealItem key={p.title} as="li" className="flex flex-col">
                  <div className="mb-4 h-px w-10 bg-accent" />
                  <h3 className="cor-subheading text-[hsl(var(--background))]">
                    {p.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[hsl(var(--background))]/70">
                    {p.body}
                  </p>
                </RevealItem>
              ))}
            </RevealStagger>
          </div>
        </section>

        {/* Proof — light. */}
        <section dir={dir} className="py-16 md:py-20" aria-labelledby="proof-title">
          <div className="mx-auto max-w-4xl px-6">
            <Reveal>
              <h2 id="proof-title" className="sr-only">
                {t.proofTitle}
              </h2>
              <QuantifiedProof lang={lang} />
              {en ? (
                <ProofStrip
                  className="mt-12"
                  clients={proofStripEn.clients}
                  title={proofStripEn.overline}
                  opensLabel={proofStripEn.opensLinkedIn}
                  dir="ltr"
                />
              ) : (
                <ProofStrip className="mt-12" />
              )}
            </Reveal>
          </div>
        </section>

        {/* Risk reversal — the guarantee, right before the decision. */}
        {/* Moved here from the landing page in v4 (2026-10-01): what has been
            checked, what has not, and the pre-registration, in full. */}
        <EvidenceSection lang={lang} />

        <section dir={dir} className="pb-4 md:pb-8" aria-labelledby="guarantee-title">
          <div className="mx-auto max-w-3xl px-6">
            <h2 id="guarantee-title" className="sr-only">
              {t.guaranteeTitle}
            </h2>
            <Reveal>{en ? <GuaranteeEn /> : <GuaranteeBand />}</Reveal>
          </div>
        </section>

        {/* Closing CTA — dark bookend. */}
        <section dir={dir} className={`${DARK} py-20 md:py-28`}>
          <Reveal className="mx-auto max-w-2xl px-6 text-center">
            <h2 className="cor-title text-[hsl(var(--background))]">
              {t.closingTitle}
            </h2>
            <p className="cor-body-lg mt-4 text-[hsl(var(--background))]/75">
              {t.closingBody}
            </p>
            <div className="mt-8">
              <Link to={book} className="ld-cta">
                {t.cta}
              </Link>
            </div>
          </Reveal>
        </section>
      </main>

      <SiteFooter lang={lang} otherTo={otherOf(pair, lang)} />
    </div>
  );
};

export default Methodology;
