/**
 * The four documents of the programme, drawn (2026-12-30).
 *
 * A UI designer who tried Erez's tools on 28.12 never read a line: "my eye
 * does not know where to look". With every word on the page turned into a bar,
 * the four weeks were four identical rows, so nothing said that each week ends
 * in a different document, or that they add up to the thing with the price.
 * Each stage now has its own silhouette, and the same silhouette stands for it
 * in the hero, in the offer and on /protocol: one sentence, a client's words, a
 * product table, a pile of messages.
 *
 * `StageGlyph` is the silhouette alone. `StageSheet` is the document at reading
 * size. Its lines are not samples: invented excerpts came off the week cards on
 * 1.10 and stay off. They are quoted from the case that is published in the
 * client's name and with her approval
 * (content/insights/from-best-client-to-one-offer.md), which the offer links
 * to. The price there was never published, so it is blacked out here. English
 * passes `blank`: her case has no approved English text (enParity.test.ts).
 */

const INK = "hsl(var(--foreground))";
const TEAL = "hsl(var(--primary))";

/** One drawn line of text: x, y, width, height. */
type Bar = readonly [number, number, number, number?];
const BARS: readonly (readonly Bar[])[] = [
  // One sentence, large, alone on the page.
  [[8, 22, 32, 6], [18, 32, 22, 6]],
  // What clients say: one line among several is marked.
  [[14, 12, 26], [20, 18, 20], [8, 30, 28, 4], [16, 38, 20, 4], [18, 50, 22]],
  // The product: rows of label and value, and the price under a rule.
  [[30, 12, 10], [8, 12, 16], [30, 20, 10], [8, 20, 16], [30, 28, 10], [8, 28, 16], [8, 45, 18, 8]],
  // The first message, on top of four more.
  [[24, 20, 14], [8, 27, 30], [14, 33, 24], [20, 39, 18]],
];

export const StageGlyph = ({ n, className = "" }: { n: number; className?: string }) => (
  <svg viewBox="0 0 48 60" className={`ltr:-scale-x-100 ${className}`} fill={INK} aria-hidden="true">
    {(n === 3 ? [8, 6, 4, 2, 0] : [0]).map((o) => (
      <rect
        key={o}
        x={0.5 + o / 2}
        y={0.5 + (n === 3 ? 8 - o : 0)}
        width={n === 3 ? 43 : 47}
        height={n === 3 ? 51 : 59}
        rx="1.5"
        fill="hsl(var(--card))"
        stroke={INK}
        strokeOpacity=".45"
      />
    ))}
    {BARS[n].map(([x, y, w, h = 2]) => (
      <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} rx="1" fillOpacity={h > 2 ? 0.9 : 0.35} />
    ))}
    {n === 1 && <rect x="39" y="28" width="2" height="16" fill={TEAL} />}
    {n === 2 && <rect x="8" y="38" width="32" height="1.5" />}
  </svg>
);

/** A line of the document that is there and is not quoted. */
const Line = ({ w = "w-full" }: { w?: string }) => (
  <span aria-hidden="true" className={`block h-2 rounded-sm bg-foreground/10 ${w}`} />
);

const PAPER = "ld-plain flex h-64 flex-col justify-center gap-3 p-5 text-sm leading-relaxed text-foreground";

const ROWS = [
  ["מה נמכר", "שני אתגרים בחודש"],
  ["למי", "ארגון שמחזיק את Dynamics, בלי צוות פנימי שמבין אותה"],
  ["לא כלול", "״המטרה שלי היא לא לפתח במקומם״"],
];

export const StageSheet = ({ n, blank = false }: { n: number; blank?: boolean }) => {
  if (n === 0)
    return (
      <div className={PAPER}>
        {blank ? (
          <>
            <span className="block h-4 w-full rounded-sm bg-foreground/80" />
            <span className="block h-4 w-2/3 rounded-sm bg-foreground/80" />
          </>
        ) : (
          <p className="font-heading text-xl font-black leading-normal">
            כל אתגר מנותב להסבר על ההיגיון של המערכת ולא נשאר רק בפתרון.
          </p>
        )}
      </div>
    );
  if (n === 1)
    return (
      <div className={PAPER}>
        <Line w="w-2/3" />
        <Line />
        <div className="space-y-2 border-s-2 border-primary ps-3 font-bold">
          {blank ? (
            <>
              <span className="block h-3 w-full rounded-sm bg-foreground/80" />
              <span className="block h-3 w-2/3 rounded-sm bg-foreground/80" />
            </>
          ) : (
            <p className="leading-relaxed">
              ״אף פעם לא דיברנו עם מתכנתת שהיא יודעת להסביר לאנשים את מה שצריך להבין.״
            </p>
          )}
        </div>
        <Line w="w-1/2" />
        <Line w="w-2/3" />
      </div>
    );
  if (n === 2)
    return (
      <dl className={PAPER}>
        {ROWS.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[4rem_1fr] items-center gap-2 border-b border-border pb-2">
            <dt className="text-xs text-muted-foreground">{blank ? <Line w="w-10" /> : k}</dt>
            <dd className="leading-snug">{blank ? <Line /> : v}</dd>
          </div>
        ))}
        <div className="grid grid-cols-[4rem_1fr] items-center gap-2">
          <dt className="font-bold">{blank ? <Line w="w-10" /> : "מחיר"}</dt>
          <dd>
            <span aria-hidden="true" className="block h-4 w-16 bg-foreground/80" />
            {!blank && <span className="sr-only">לא פורסם</span>}
          </dd>
        </div>
      </dl>
    );
  return (
    <div className="ld-pile">
      <div className={PAPER}>
        {blank ? <Line w="w-1/3" /> : <p>היי [שם],</p>}
        <Line w="w-2/3" />
        {blank ? (
          <>
            <Line />
            <Line />
          </>
        ) : (
          <p>יוצא לכם לשאול על Dynamics ״למה היא עובדת כל כך שונה מכל מערכת אחרת?״</p>
        )}
        <Line />
        <Line w="w-1/2" />
      </div>
    </div>
  );
};
