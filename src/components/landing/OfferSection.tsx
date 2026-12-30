import type { MouseEvent } from "react";
import { Link } from "react-router-dom";
import { program, stages } from "@/data/sprint-stages";
import GuaranteeBand from "@/components/GuaranteeBand";
import { trackCtaClick } from "@/lib/analytics";
import { useDiagnosticForm } from "./DiagnosticFormProvider";
import SpotsLeft from "./SpotsLeft";
import SectionHead from "./SectionHead";
import { CorSeal } from "@/components/brand/CorMark";
import { StageSheet } from "@/components/StageSheet";

/**
 * What the reader leaves with, and what it costs. One offer.
 *
 * The page used to sell five things: four stages priced one by one, and a
 * package framed as a discount on their sum, with a quiz to pick between
 * them. Every choice the page hands over is a reason to postpone the call,
 * and the cheapest door on the menu is the one a hesitant reader walks
 * through. Here the four stages are what they actually are, four weeks of one
 * programme, each ending in a document, and there is one price.
 *
 * Operator decision 2026-09-29: one price for the programme, in two payments,
 * and the stages are not sold separately. The signed guarantee sits on the
 * price sheet, under the number it backs.
 *
 * Every word about a stage is read from sprint-stages. Nothing is re-typed.
 *
 * Headings are the buyer's words (`buyerTitle`), with the method's own stage
 * names demoted to a label: graph heuristic H21 says the marketing gate speaks
 * the way the buyer describes the problem, and the verbs (חילוץ, הבלטה…) are
 * the expert's map. The intro carries the method's ownership principle in the
 * wording /protocol already uses, because the documents are hers, not handed
 * over (graph heuristic H18, U1).
 */
/**
 * Since 2026-12-30 each week is drawn as the document it ends in
 * (StageSheet.tsx), side by side in reading order, and four lines run from the
 * four documents into the one priced sheet: the brand's own sign, used here as
 * the explanation of the offer. The rows of 2.10 replaced a grid of identical
 * cards; these are four different documents, not cards.
 */
/** The proposal's line items: what the page already says the programme holds. */
const LINE_ITEMS = [
  "4 פגישות של 60 דקות, במשך 30 יום",
  "ליווי בין הפגישות",
  "4 מסמכים שנשארים אצלכם",
  "עוברים ביחד על הפנייה הראשונה",
];

const OfferSection = () => {
  const { requestForm } = useDiagnosticForm();

  const onCta = (e: MouseEvent<HTMLAnchorElement>) => {
    trackCtaClick("offer_book");
    e.preventDefault();
    requestForm("full_package");
  };

  return (
    <section
      id="offer"
      dir="rtl"
      aria-labelledby="offer-title"
      className="ld-section ld-desk"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="max-w-2xl">
          <SectionHead label="מה נשאר אצלכם" />
          <h2 id="offer-title" className="cor-title mt-4 text-foreground">
            ארבע פגישות, אחת בכל שבוע.
          </h2>
          <p className="cor-body-lg mt-5 text-foreground">
            בסוף כל שבוע יוצאים עם מסמך מוכן ביד, והניסוח בו שלכם. אני נזהר מלהכניס לכם מילים לפה.
          </p>
        </div>

        {/* Phones: a row of sheets to leaf through, each one most of the
            screen wide so the next one's edge shows. Stacked, the four cost
            more than two screens before the price. Wider screens get a grid.
            `relative` is load-bearing: the sr-only week labels are absolutely
            positioned, and without a positioned ancestor inside the scroller
            they escape its clipping and widen the whole document (measured:
            975px on a 390px phone, which zoomed the page out). */}
        <ol tabIndex={0} aria-label="ארבעת השבועות" className="relative -mx-5 mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto px-5 pb-6 [scrollbar-width:none] md:mx-0 md:mt-12 md:grid md:grid-cols-2 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-4 [&::-webkit-scrollbar]:hidden">
          {stages.map((s, i) => (
            <li
              key={s.number}
              className="flex w-[70%] shrink-0 snap-center flex-col sm:w-[45%] md:w-auto"
            >
              <p className="mb-3 text-xs font-bold text-muted-foreground">
                שבוע {i + 1}, {s.name}
              </p>
              <StageSheet n={i} />

              <h3 className="mt-6 font-heading text-xl font-black leading-tight text-foreground">
                <span className="sr-only">שבוע {i + 1}: </span>
                {s.buyerTitle}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-foreground">
                {s.deliverable}
              </p>
              {s.example && (
                <Link
                  to={s.example.href}
                  className="mt-3 self-start text-sm font-bold text-foreground underline decoration-foreground/40 underline-offset-4 hover:decoration-foreground"
                >
                  {s.example.label}
                </Link>
              )}
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm text-muted-foreground">
          השורות במסמכים הן מהעבודה עם חרות דרור.{" "}
          <Link to="/insights/from-best-client-to-one-offer/" className="ld-link">
            המקרה המלא
          </Link>
        </p>

        {/* Four documents, one priced sheet. */}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 20"
          preserveAspectRatio="none"
          className="mt-6 hidden h-16 w-full text-primary lg:block"
        >
          <path
            d="M12 0C12 14 50 6 50 20M37 0C37 12 50 8 50 20M63 0C63 12 50 8 50 20M88 0C88 14 50 6 50 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* The price as the document it is: a one-page proposal lying on the
            desk, with line items, a total, the signed guarantee as a clause,
            and a signature line. Every line item is copy the page already
            carries; nothing new is promised here. */}
        <div id="price" className="ld-sheet ld-stack mt-8 p-6 sm:p-10 lg:mt-0">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-foreground/15 pb-4">
            <h3 className="font-heading text-xl font-black text-foreground sm:text-2xl">
              הצעה: {program.name}
            </h3>
            <p className="text-xs font-bold text-muted-foreground">
              ארז טל-שיר
            </p>
          </div>

          <div className="mt-6 grid gap-10 md:grid-cols-[1.25fr_0.75fr] md:gap-14">
            <div>
              <ul className="space-y-3 text-foreground">
                {LINE_ITEMS.map((item) => (
                  <li key={item} className="ld-line">
                    <span>{item}</span>
                    <span className="ld-line__leader" aria-hidden="true" />
                    <span className="text-sm text-muted-foreground">כלול</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex items-end justify-between gap-4 border-t-2 border-foreground pt-4">
                <span className="font-bold text-foreground">סה״כ</span>
                <span className="text-end">
                  <span className="ld-price">{program.priceLabel}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    {program.installmentsLabel}
                  </span>
                  <span className="block text-sm text-muted-foreground">
                    {program.finalLabel}
                  </span>
                </span>
              </div>
              <p className="mt-3 text-sm text-foreground">
                ואם זה לא עבד? החזר מלא, לפי ההתחייבות שמתחת.
              </p>
              <SpotsLeft className="mt-5 text-sm text-muted-foreground" />
            </div>

            <div className="flex flex-col gap-4 md:pt-1">
              <a href="#book" onClick={onCta} className="ld-cta w-full">
                לתיאום שיחת התאמה
              </a>
              <p className="text-sm leading-relaxed text-muted-foreground">
                בשיחה בודקים אם יש התאמה ומאיפה מתחילים.
              </p>
            </div>
          </div>

          {/* The signed guarantee, as a clause of the proposal, under the
              number it backs. */}
          <GuaranteeBand framed={false} className="mt-10 border-t border-foreground/15 pt-8" />

          {/* Signed and sealed: the brand's seal pressed beside the signature,
              overlapping the line the way a stamp lands on paper. */}
          <div className="mt-10 flex items-end justify-end">
            <CorSeal id="cor-seal-offer" className="cor-seal relative z-10 -me-6 h-24 w-24 shrink-0 sm:h-28 sm:w-28" />
            <div className="ld-sign w-56 text-center">
              <span className="font-heading text-lg font-bold text-foreground">ארז טל-שיר</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default OfferSection;
