import { describe, it, expect } from "vitest";
import {
  BLOCKS,
  FIELDS,
  balanceOf,
  dayLabel,
  dayName,
  emptyCount,
  quoteHtml,
  quoteText,
  softWord,
  sumLabel,
  type Piece,
} from "./quote";

/** Every field a block names, in order. */
function used(): string[] {
  const ids: string[] = [];
  const take = (pieces: Piece[]) => {
    for (const p of pieces) if (typeof p !== "string" && "field" in p) ids.push(p.field);
  };
  for (const b of BLOCKS) {
    if (b.kind === "lines") b.lines.forEach((l) => take(l.pieces));
    else if (b.kind === "title" || b.kind === "para") take(b.pieces);
    else if (b.kind === "list")
      b.items.forEach((item) => {
        take(item.lead ?? []);
        take(item.pieces);
      });
  }
  return ids;
}

describe("the price quote a reader fills in", () => {
  it("has a blank for every field, once", () => {
    expect(used().sort()).toEqual(Object.keys(FIELDS).sort());
  });

  it("gives the blank template when nothing is written", () => {
    const text = quoteText({});
    // The lines the page carried as text until 31.12, word for word.
    for (const line of [
      "לכבוד: [שם הלקוח, והעסק שלו]",
      "מאת: [השם שלכם, ומה אתם עושים]",
      "נשלחה: [יום ותאריך]",
      "[התוצאה שהלקוח ביקש, במילים שלו]: [מה עושים, ובכמה זמן]",
      "בשיחה ביום [יום ותאריך], עלו שלושה דברים:",
      "- [מה קורה אצל הלקוח היום, עם מספר אם נאמר מספר]",
      "- [השלב הראשון]: [איפה נפגשים ומה עושים]. בסוף השלב יש [מה יוצא ממנו].",
      "- [השלב האחרון]: [מה עושים, ומתי סופרים].",
      "- [דבר אחד שאפשר להחזיק ביד, ולמה הוא משמש]",
      "העבודה כולה עולה [סכום אחד] ₪. [האם הסכום כולל מע״מ]",
      "הסכום הראשון הוא [סכום] ₪, ביום [יום ותאריך], היום שבו מתחילים. היתרה, [סכום] ₪, [מתי, ובכמה חלקים].",
      "[מה נשאר אצל הלקוח]",
      "היום [המספר שהלקוח רוצה לשנות, כמו שהוא היום]. ביום [יום ותאריך], בפגישה האחרונה, סופרים שוב באותה דרך.",
      'ההצעה בתוקף עד [יום ותאריך]. כדי להתחיל ב-[תאריך], מספיק להשיב למייל הזה במילה "מתחילים".',
    ]) {
      expect(text.split("\n")).toContain(line);
    }
    expect(emptyCount({})).toBe(Object.keys(FIELDS).length);
  });

  it("puts each heading on a line of its own, with a blank line before it", () => {
    const lines = quoteText({}).split("\n");
    for (const heading of ["מה עלה בשיחה", "מה מקבלים", "כמה זה עולה", "הצעד הבא"]) {
      const at = lines.indexOf(heading);
      expect(at).toBeGreaterThan(0);
      expect(lines[at - 1]).toBe("");
    }
  });

  it("names the day of the week from the date", () => {
    expect(dayName("2026-12-08")).toBe("שלישי");
    expect(dayLabel("2026-12-08")).toBe("יום שלישי, 8.12.2026");
    expect(dayLabel("2026-12-01", "named")).toBe("שלישי, 1.12.2026");
    expect(dayLabel("2027-01-03", "short")).toBe("3.1");
    expect(dayName("2027-01-03")).toBe("ראשון");
  });

  it("does not take a day the calendar does not have", () => {
    expect(dayLabel("2027-02-31")).toBe("");
    expect(dayLabel("מחר")).toBe("");
    expect(quoteText({ sent: "2027-02-31" })).toContain("נשלחה: [יום ותאריך]");
  });

  it("writes a sum with a separator, and leaves other text as written", () => {
    expect(sumLabel("8500")).toBe("8,500");
    expect(sumLabel("8,500 ₪")).toBe("8,500");
    expect(sumLabel("בין 8 ל-9 אלף")).toBe("בין 8 ל-9 אלף");
  });

  it("works out the balance once both sums are numbers", () => {
    expect(balanceOf({ total: "8500", first: "2,500" })).toBe("6,000");
    expect(balanceOf({ total: "8500" })).toBe("");
    expect(balanceOf({ total: "2500", first: "2500" })).toBe("");
    expect(balanceOf({ total: "בערך 8500", first: "2500" })).toBe("");
  });

  it("builds the sentences of the example from what is written", () => {
    const text = quoteText({
      sent: "2026-12-08",
      call: "2026-12-01",
      total: "8500",
      vat: "הסכום כולל מע״מ.",
      first: "2500",
      start: "2027-01-03",
      rest: "מתחלקת לשני סכומים של 3,000 ₪",
      valid: "2026-12-17",
      count: "2027-03-31",
    });
    expect(text).toContain("נשלחה: יום שלישי, 8.12.2026");
    expect(text).toContain("בשיחה ביום שלישי, 1.12.2026, עלו שלושה דברים:");
    expect(text).toContain("העבודה כולה עולה 8,500 ₪. הסכום כולל מע״מ.");
    expect(text).toContain(
      "הסכום הראשון הוא 2,500 ₪, ביום ראשון, 3.1.2027, היום שבו מתחילים. היתרה, 6,000 ₪, מתחלקת לשני סכומים של 3,000 ₪.",
    );
    expect(text).toContain("ביום רביעי, 31.3.2027, בפגישה האחרונה, סופרים שוב באותה דרך.");
    expect(text).toContain("ההצעה בתוקף עד יום חמישי, 17.12.2026. כדי להתחיל ב-3.1, מספיק להשיב");
    expect(emptyCount({ sent: "2026-12-08", client: "  " })).toBe(Object.keys(FIELDS).length - 1);
  });

  it("keeps one full stop when the reader closed the sentence", () => {
    const text = quoteText({ s3what: "נפגשים שוב, ובסוף הפגישה סופרים פניות.", out: "הצילום נשאר אצל הסטודיו." });
    expect(text).toContain("נפגשים שוב, ובסוף הפגישה סופרים פניות.\n");
    expect(text).not.toContain("..");
    expect(text).toContain("הצילום נשאר אצל הסטודיו.\n");
  });

  it("puts a long answer written on several lines on one line", () => {
    expect(quoteText({ now: "שתי פניות בחודש\nמאינסטגרם" })).toContain("- שתי פניות בחודש מאינסטגרם");
  });

  it("gives the same quote with headings and a list, and escapes what was written", () => {
    const html = quoteHtml({ client: 'דנה <b>"סטודיו"</b> & שות׳', g1: "תוכנית לכל שבוע" });
    expect(html.startsWith('<div dir="rtl">')).toBe(true);
    expect(html).toContain("<strong>לכבוד:</strong> דנה &lt;b&gt;&quot;סטודיו&quot;&lt;/b&gt; &amp; שות׳");
    expect(html).toContain("<h3>מה מקבלים</h3><ul><li>תוכנית לכל שבוע</li>");
    expect(html).toContain("<li><strong>[השלב הראשון]:</strong> [איפה נפגשים ומה עושים].");
    expect(html).not.toContain("<b>");
  });

  it("marks a word that names help and not a thing", () => {
    expect(softWord("ליווי צמוד לשלושה חודשים")).toBe("ליווי");
    expect(softWord("שעה של ייעוץ בחודש")).toBe("ייעוץ");
    expect(softWord("מסמך עם האסטרטגיה")).toBe("אסטרטגיה");
    expect(softWord("תוכנית לכל שבוע, דף אחד וטבלה")).toBe("");
    expect(softWord("")).toBe("");
  });
});
