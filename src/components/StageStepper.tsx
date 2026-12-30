import { useRef, useState, type KeyboardEvent } from "react";
import { stages as heStages, type Stage } from "@/data/sprint-stages";
import { StageGlyph } from "@/components/StageSheet";

/**
 * Interactive stepper for the four stages. Instead of stacking four long cards
 * (a wall of scroll), the visitor clicks between stages and reads one at a time
 * — much less reading fatigue, and it makes the "fixed order" tangible.
 *
 * Accessible tabs pattern: roving tabindex + arrow/Home/End keys. Every panel
 * stays in the DOM (inactive ones `hidden`), so the prerendered HTML carries all
 * four stages' text for crawlers — the shorter page costs nothing in SEO.
 */
/** The fields a tab and its panel read, so the English page can pass its own text. */
type StepperStage = Pick<Stage, "number" | "verb" | "name" | "buyerTitle" | "description" | "deliverable">;

const HE_LABELS = {
  list: "שלבי הרצף",
  bring: "מה מביאים",
  deliverable: "תוצר ביד",
  next: "מתי עוברים הלאה",
};

const StageStepper = ({
  exitCriteria,
  inputs,
  transformations,
  stages = heStages,
  labels = HE_LABELS,
  dir = "rtl",
}: {
  exitCriteria: Record<string, string>;
  inputs: Record<string, string>;
  transformations: Record<string, string>;
  /** /en/protocol (3.12) passes the English stages, labels and direction. */
  stages?: readonly StepperStage[];
  labels?: typeof HE_LABELS;
  dir?: "rtl" | "ltr";
}) => {
  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const focusTab = (i: number) => {
    const next = (i + stages.length) % stages.length;
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    // The next tab is the one further along the reading direction: leftward
    // in Hebrew, rightward in English.
    const forward = dir === "rtl" ? "ArrowLeft" : "ArrowRight";
    const back = dir === "rtl" ? "ArrowRight" : "ArrowLeft";
    switch (e.key) {
      case forward:
        e.preventDefault();
        focusTab(active + 1);
        break;
      case back:
        e.preventDefault();
        focusTab(active - 1);
        break;
      case "Home":
        e.preventDefault();
        focusTab(0);
        break;
      case "End":
        e.preventDefault();
        focusTab(stages.length - 1);
        break;
    }
  };

  return (
    <div dir={dir}>
      <div
        role="tablist"
        aria-label={labels.list}
        onKeyDown={onKeyDown}
        className="grid grid-cols-4"
      >
        {stages.map((s, i) => {
          const selected = i === active;
          return (
            <button
              key={s.number}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              role="tab"
              id={`stage-tab-${s.number}`}
              aria-selected={selected}
              aria-controls={`stage-panel-${s.number}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(i)}
              className={`group flex flex-col items-center gap-2 rounded-t-lg border px-1 py-4 transition-colors ${
                selected
                  ? "border-border border-b-card bg-card text-foreground"
                  : "border-transparent border-b-border text-muted-foreground hover:text-foreground"
              }`}
            >
              <StageGlyph
                n={i}
                className={`h-14 transition-opacity sm:h-16 ${selected ? "" : "opacity-60 group-hover:opacity-100"}`}
              />
              <span className="flex items-baseline gap-1.5 text-sm font-semibold">
                <span className="text-xs tabular-nums text-muted-foreground">{i + 1}</span>
                {s.verb}
              </span>
            </button>
          );
        })}
      </div>

      {stages.map((s, i) => (
        <div
          key={s.number}
          role="tabpanel"
          id={`stage-panel-${s.number}`}
          aria-labelledby={`stage-tab-${s.number}`}
          hidden={i !== active}
          className="ld-in rounded-b-xl border border-t-0 border-border bg-card p-6 md:p-8"
        >
          {/* The stage price that sat opposite the name came out on
              2026-09-29, when the programme became one unit. */}
          <div className="border-b border-border pb-4">
            <p className="text-xs font-bold text-muted-foreground">{s.name}</p>
            <h3 className="cor-heading mt-1 text-foreground">{s.buyerTitle}</h3>
          </div>

          <p className="mt-5 cor-body-lg text-foreground">{s.description}</p>

          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            <div className="border-s-2 border-border ps-3">
              <p className="text-xs font-semibold tracking-wide text-muted-foreground">
                {labels.bring}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-foreground">
                {inputs[s.number]}
              </p>
            </div>
            <div className="border-s-2 border-border ps-3">
              <p className="text-xs font-semibold tracking-wide text-muted-foreground">
                {labels.deliverable}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-foreground">
                {s.deliverable}
              </p>
            </div>
            <div className="border-s-2 border-accent/40 ps-3">
              <p className="text-xs font-semibold tracking-wide text-accent">
                {labels.next}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-foreground">
                {exitCriteria[s.number]}
              </p>
            </div>
          </div>

          {/* Compact input → mechanism → output chain, so the transformation
              is scannable without reading all three fields above. */}
          <p className="mt-6 border-t border-border pt-4 text-start text-xs leading-relaxed text-muted-foreground sm:text-sm">
            {transformations[s.number]}
          </p>
        </div>
      ))}
    </div>
  );
};

export default StageStepper;
