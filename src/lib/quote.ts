/**
 * The price quote a reader fills in on /insights/price-quote-example/ (31.12).
 *
 * Until then the page carried a blank template as text: the same parts as the
 * full example above it, with square brackets where the reader writes. A
 * reader had to copy it out and fill it somewhere else. Here the template is
 * data, so the page can draw a field for each bracket (QuoteBuilder) and hand
 * back the finished text, with the dates and the balance worked out.
 *
 * A part left empty comes out as its hint in square brackets, as the template
 * had it, so copying with nothing filled gives the old blank template.
 *
 * Nothing here talks to a server. What is written stays in the browser.
 */

export type FieldKind = "line" | "long" | "day" | "sum";

export type Field = {
  /** The hint in the brackets: what the reader writes there. */
  hint: string;
  kind: FieldKind;
  /** A fuller name for a screen reader, where the hint alone repeats. */
  label?: string;
};

export type Piece =
  | string
  /** `form` is for a day: "full" reads "יום שלישי, 8.12.2026", "named" drops the "יום" the sentence already has. */
  | { field: string; form?: "full" | "named" }
  /** The start day again, as day and month only ("3.1"). */
  | { echo: string }
  /** The whole sum less the first sum. */
  | { calc: "balance" };

export type Item = { lead?: Piece[]; pieces: Piece[] };

export type Block =
  | { kind: "lines"; lines: { label: string; pieces: Piece[] }[] }
  | { kind: "title"; pieces: Piece[] }
  | { kind: "heading"; text: string }
  | { kind: "para"; pieces: Piece[] }
  | { kind: "list"; items: Item[]; checked?: boolean };

export type Values = Record<string, string>;

export const FIELDS: Record<string, Field> = {
  client: { hint: "שם הלקוח, והעסק שלו", kind: "line" },
  from: { hint: "השם שלכם, ומה אתם עושים", kind: "line" },
  sent: { hint: "יום ותאריך", kind: "day", label: "היום שבו ההצעה נשלחת" },
  result: { hint: "התוצאה שהלקוח ביקש, במילים שלו", kind: "line" },
  what: { hint: "מה עושים, ובכמה זמן", kind: "line" },
  call: { hint: "יום ותאריך", kind: "day", label: "היום שבו הייתה השיחה" },
  now: { hint: "מה קורה אצל הלקוח היום, עם מספר אם נאמר מספר", kind: "long" },
  works: { hint: "מה כבר עובד אצלו", kind: "long" },
  phrase: { hint: "המשפט שחזר בשיחה, במילים שלו", kind: "long" },
  s1name: { hint: "השלב הראשון", kind: "line", label: "השם של השלב הראשון" },
  s1what: { hint: "איפה נפגשים ומה עושים", kind: "long", label: "השלב הראשון: איפה נפגשים ומה עושים" },
  s1out: { hint: "מה יוצא ממנו", kind: "line", label: "השלב הראשון: מה יוצא ממנו" },
  s2name: { hint: "השלב השני", kind: "line", label: "השם של השלב השני" },
  s2what: { hint: "מה עושים", kind: "long", label: "השלב השני: מה עושים" },
  s2out: { hint: "מה יוצא ממנו", kind: "line", label: "השלב השני: מה יוצא ממנו" },
  s3name: { hint: "השלב האחרון", kind: "line", label: "השם של השלב האחרון" },
  s3what: { hint: "מה עושים, ומתי סופרים", kind: "long", label: "השלב האחרון: מה עושים, ומתי סופרים" },
  g1: { hint: "דבר אחד שאפשר להחזיק ביד, ולמה הוא משמש", kind: "long" },
  g2: { hint: "דבר שני", kind: "long", label: "דבר שני שהלקוח מקבל" },
  g3: { hint: "דבר שלישי", kind: "long", label: "דבר שלישי שהלקוח מקבל" },
  total: { hint: "סכום אחד", kind: "sum", label: "הסכום לכל העבודה" },
  vat: { hint: "האם הסכום כולל מע״מ", kind: "line" },
  first: { hint: "סכום", kind: "sum", label: "הסכום הראשון" },
  start: { hint: "יום ותאריך", kind: "day", label: "היום שבו מתחילים" },
  rest: { hint: "מתי, ובכמה חלקים", kind: "long", label: "היתרה: מתי, ובכמה חלקים" },
  out: { hint: "מה נשאר אצל הלקוח", kind: "long" },
  today: { hint: "המספר שהלקוח רוצה לשנות, כמו שהוא היום", kind: "long" },
  count: { hint: "יום ותאריך", kind: "day", label: "היום שבו סופרים שוב" },
  valid: { hint: "יום ותאריך", kind: "day", label: "היום שעד אליו ההצעה בתוקף" },
};

/** The quote, part by part, in the order of the full example on the page. */
export const BLOCKS: Block[] = [
  {
    kind: "lines",
    lines: [
      { label: "לכבוד:", pieces: [{ field: "client" }] },
      { label: "מאת:", pieces: [{ field: "from" }] },
      { label: "נשלחה:", pieces: [{ field: "sent", form: "full" }] },
    ],
  },
  { kind: "title", pieces: [{ field: "result" }, ": ", { field: "what" }] },

  { kind: "heading", text: "מה עלה בשיחה" },
  { kind: "para", pieces: ["בשיחה ביום ", { field: "call", form: "named" }, ", עלו שלושה דברים:"] },
  {
    kind: "list",
    items: [{ pieces: [{ field: "now" }] }, { pieces: [{ field: "works" }] }, { pieces: [{ field: "phrase" }] }],
  },

  { kind: "heading", text: "מה עושים יחד" },
  {
    kind: "list",
    items: [
      { lead: [{ field: "s1name" }, ":"], pieces: [{ field: "s1what" }, ". בסוף השלב יש ", { field: "s1out" }, "."] },
      { lead: [{ field: "s2name" }, ":"], pieces: [{ field: "s2what" }, ". בסוף השלב יש ", { field: "s2out" }, "."] },
      { lead: [{ field: "s3name" }, ":"], pieces: [{ field: "s3what" }, "."] },
    ],
  },

  { kind: "heading", text: "מה מקבלים" },
  {
    kind: "list",
    checked: true,
    items: [{ pieces: [{ field: "g1" }] }, { pieces: [{ field: "g2" }] }, { pieces: [{ field: "g3" }] }],
  },

  { kind: "heading", text: "כמה זה עולה" },
  { kind: "para", pieces: ["העבודה כולה עולה ", { field: "total" }, " ₪. ", { field: "vat" }] },

  { kind: "heading", text: "הסכום הראשון" },
  {
    kind: "para",
    pieces: [
      "הסכום הראשון הוא ",
      { field: "first" },
      " ₪, ביום ",
      { field: "start", form: "named" },
      ", היום שבו מתחילים. היתרה, ",
      { calc: "balance" },
      " ₪, ",
      { field: "rest" },
      ".",
    ],
  },

  { kind: "heading", text: "מה לא כלול" },
  { kind: "para", pieces: [{ field: "out" }] },

  { kind: "heading", text: "איך נדע שזה עבד" },
  {
    kind: "para",
    pieces: [
      "היום ",
      { field: "today" },
      ". ביום ",
      { field: "count", form: "named" },
      ", בפגישה האחרונה, סופרים שוב באותה דרך.",
    ],
  },

  { kind: "heading", text: "הצעד הבא" },
  {
    kind: "para",
    pieces: [
      "ההצעה בתוקף עד ",
      { field: "valid", form: "full" },
      ". כדי להתחיל ב-",
      { echo: "start" },
      ', מספיק להשיב למייל הזה במילה "מתחילים".',
    ],
  },
];

const DAYS = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"];

/** The year, month and day of "2026-12-08", or null when it is not a date. */
function parts(iso: string): [number, number, number] | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d));
  // A day the calendar does not have (31.2) rolls over; that is not a date.
  if (date.getUTCMonth() !== mo - 1 || date.getUTCDate() !== d) return null;
  return [y, mo, d];
}

/** "שלישי" for "2026-12-08". Read from the date itself, so no time zone moves it. */
export function dayName(iso: string): string {
  const p = parts(iso);
  return p ? DAYS[new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay()] : "";
}

/** "שלישי, 8.12.2026" ("named"), "יום שלישי, 8.12.2026" ("full"), or "8.12" ("short"). */
export function dayLabel(iso: string, form: "full" | "named" | "short" = "full"): string {
  const p = parts(iso);
  if (!p) return "";
  const [y, mo, d] = p;
  if (form === "short") return `${d}.${mo}`;
  const named = `${dayName(iso)}, ${d}.${mo}.${y}`;
  return form === "full" ? `יום ${named}` : named;
}

/** The number in "8500", "8,500" or "8500 ₪", or null when it is not one sum. */
export function sumOf(text: string): number | null {
  const t = text.replace(/[₪\s,]/g, "");
  if (!/^\d+(\.\d+)?$/.test(t)) return null;
  return Number(t);
}

const grouped = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 2 });

/** "8,500" for "8500". Anything that is not one number stays as it was written. */
export function sumLabel(text: string): string {
  const n = sumOf(text);
  return n === null ? text.trim() : grouped(n);
}

/** The whole sum less the first sum, or "" until both are numbers and something is left. */
export function balanceOf(v: Values): string {
  const total = sumOf(v.total ?? "");
  const first = sumOf(v.first ?? "");
  if (total === null || first === null || total <= first) return "";
  return grouped(total - first);
}

/**
 * Words that name help and not a thing: the list of what the client gets holds
 * only what can be held, so that both sides can check at the end that it was
 * handed over. A fixed list, as on /bidul; it does not understand the text.
 */
const SOFT = ["ליווי", "אסטרטגיה", "ייעוץ", "תמיכה", "זמינות"];

/** The first such word in the text, or "". */
export function softWord(text: string): string {
  for (const word of text.split(/[^א-ת]+/)) {
    const hit = SOFT.find((s) => word.endsWith(s) && word.length - s.length <= 2);
    if (hit) return hit;
  }
  return "";
}

/** A field's own text, as it goes into the quote; "" when nothing was written. */
function written(id: string, v: Values, form?: "full" | "named"): string {
  const raw = (v[id] ?? "").trim();
  if (!raw) return "";
  const kind = FIELDS[id].kind;
  if (kind === "day") return dayLabel(raw, form ?? "full");
  if (kind === "sum") return sumLabel(raw);
  return raw.replace(/\s*\n+\s*/g, " ");
}

/** One piece as text: what was written, or its hint in square brackets. */
function shown(piece: Piece, v: Values): string {
  if (typeof piece === "string") return piece;
  if ("calc" in piece) return balanceOf(v) || "[סכום]";
  if ("echo" in piece) return dayLabel(v[piece.echo] ?? "", "short") || "[תאריך]";
  return written(piece.field, v, piece.form) || `[${FIELDS[piece.field].hint}]`;
}

/** A reader who closed a sentence gets one full stop, not theirs and the template's. */
function tidy(line: string): string {
  return line
    .replace(/([.!?])\s*\.(?=\s|$)/g, "$1")
    .replace(/[.,]\s*,/g, ",")
    .replace(/\s+/g, " ")
    .trim();
}

const join = (pieces: Piece[], v: Values) => pieces.map((p) => shown(p, v)).join("");

/** The quote as plain text, for a mail or a document. */
export function quoteText(v: Values): string {
  const out: string[] = [];
  for (const block of BLOCKS) {
    if (block.kind === "lines") {
      for (const line of block.lines) out.push(tidy(`${line.label} ${join(line.pieces, v)}`));
      out.push("");
    } else if (block.kind === "title") {
      out.push(tidy(join(block.pieces, v)), "");
    } else if (block.kind === "heading") {
      if (out[out.length - 1] !== "") out.push("");
      out.push(block.text);
    } else if (block.kind === "para") {
      out.push(tidy(join(block.pieces, v)));
    } else {
      for (const item of block.items) {
        const lead = item.lead ? `${join(item.lead, v)} ` : "";
        out.push(tidy(`- ${lead}${join(item.pieces, v)}`));
      }
    }
  }
  return out.join("\n").trim() + "\n";
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * The same quote with its headings, bold and list, for a paste into a mail or
 * a document that keeps them. Everything the reader wrote is escaped.
 */
export function quoteHtml(v: Values): string {
  const out: string[] = ['<div dir="rtl">'];
  for (const block of BLOCKS) {
    if (block.kind === "lines") {
      const lines = block.lines.map((l) => `<strong>${esc(l.label)}</strong> ${esc(tidy(join(l.pieces, v)))}`);
      out.push(`<p>${lines.join("<br>")}</p>`);
    } else if (block.kind === "title") {
      out.push(`<h2>${esc(tidy(join(block.pieces, v)))}</h2>`);
    } else if (block.kind === "heading") {
      out.push(`<h3>${esc(block.text)}</h3>`);
    } else if (block.kind === "para") {
      out.push(`<p>${esc(tidy(join(block.pieces, v)))}</p>`);
    } else {
      const items = block.items.map((item) => {
        const lead = item.lead ? `<strong>${esc(tidy(join(item.lead, v)))}</strong> ` : "";
        return `<li>${lead}${esc(tidy(join(item.pieces, v)))}</li>`;
      });
      out.push(`<ul>${items.join("")}</ul>`);
    }
  }
  out.push("</div>");
  return out.join("");
}

/** How many of the parts the reader fills are still empty. */
export function emptyCount(v: Values): number {
  return Object.keys(FIELDS).filter((id) => !(v[id] ?? "").trim()).length;
}

/**
 * A piece of the template's own text as the page shows it between two fields:
 * without the punctuation that only makes sense once the fields are text.
 */
export function between(text: string): string {
  return text.replace(/^[.,:\s]+/, "").replace(/\s+$/, "");
}
