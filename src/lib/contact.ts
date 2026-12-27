/**
 * How to reach Erez outside the calendar, kept in one place.
 *
 * WhatsApp is the default channel for small business in Israel: four of the
 * eight competitor pages checked on 2026-10-01 float a WhatsApp button, and
 * none of them offers calendar booking. The calendar stays the first path on
 * this site; WhatsApp is the second, for the reader who would rather write.
 *
 * The number and the LinkedIn profile were given by Erez for publication on
 * 2026-10-01.
 */
export type Lang = "he" | "en";

export const WHATSAPP_DISPLAY = "052-4545963";
const WHATSAPP_INTL = "972524545963";

/** The first message, pre-filled, so the chat opens with a reason to answer. */
const WHATSAPP_OPENER: Record<Lang, string> = {
  he: "היי ארז, הגעתי מהאתר ואשמח לשמוע על שיחת התאמה.",
  en: "Hi Erez, I found your site and would like to hear about a fit call.",
};

/**
 * The opener for a door page (2026-11-23). The page's one small step is to send
 * the sentence you use today, so the chat opens ready for it, after the words
 * "הגעתי מהאתר" that find the chat in Erez's WhatsApp.
 */
const WHATSAPP_OPENER_SENTENCE = "היי ארז, הגעתי מהאתר. זה המשפט שלי היום: ";

/**
 * The same door in English (2.12), for the English articles. "I found your
 * site" plays the part of "הגעתי מהאתר": the words a chat from the site is
 * found by.
 */
const WHATSAPP_OPENER_SENTENCE_EN = "Hi Erez, I found your site. This is my sentence today: ";

/**
 * The home page's first step (4.12, Erez: «תעשה את זה בבקשה» on option א):
 * one sentence on what you sell and to whom, answered with the first thing
 * Erez would change. The chat opens ready for that sentence. The locked
 * prediction ACQ-N51 counts chats that open with exactly this, so changing it
 * breaks the count; it still starts with "הגעתי מהאתר", which ACQ-N44 and
 * ACQ-N48 count. Hebrew only: the English home page keeps its fit-call opener.
 */
export const WHATSAPP_OPENER_BUSINESS = "היי ארז, הגעתי מהאתר. העסק שלי במשפט אחד: ";

export function whatsappUrl(lang: Lang = "he", topic?: "sentence" | "business"): string {
  const text =
    lang !== "he"
      ? topic === "sentence"
        ? WHATSAPP_OPENER_SENTENCE_EN
        : WHATSAPP_OPENER[lang]
      : topic === "sentence"
        ? WHATSAPP_OPENER_SENTENCE
        : topic === "business"
          ? WHATSAPP_OPENER_BUSINESS
          : WHATSAPP_OPENER.he;
  return `https://wa.me/${WHATSAPP_INTL}?text=${encodeURIComponent(text)}`;
}

/**
 * The first line of the message a /bidul worksheet sends. The prediction
 * locked on the page (ACQ-N26) counts chats that open with exactly this, so
 * changing it breaks the count. It carries no word of the person's own.
 */
export const WHATSAPP_OPENER_SHEET =
  "היי ארז, הגעתי מהאתר. מילאתי את דף חמש השאלות.";

/**
 * The same first line for the English sheet, /en/bidul (3.12). "I found your
 * site" is the marker every English opener starts with, so the chat is found
 * the same way. The Hebrew line above stays as it is, for its count.
 */
export const WHATSAPP_OPENER_SHEET_EN =
  "Hi Erez, I found your site. I filled in the five questions page.";

export type SheetLine = { label: string; text: string };

/** Per-answer and whole-message limits for the WhatsApp link, in characters. */
const SHEET_ANSWER_MAX = 260;
const SHEET_TEXT_MAX = 1700;

function clip(text: string, max: number): string {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length <= max ? flat : `${flat.slice(0, max - 1).trimEnd()}…`;
}

/**
 * The worksheet as plain text: the person's sentence, then their answers,
 * numbered. `max` clips each answer; the copy button passes none and gets the
 * whole text.
 */
export function sheetText(sentence: string, lines: SheetLine[], max?: number): string {
  const cut = (t: string) => (max ? clip(t, max) : t.trim());
  const body = lines
    .filter((l) => l.text.trim() !== "")
    .map((l, i) => `${i + 1}. ${l.label}\n${cut(l.text)}`);
  const head = sentence.trim() === "" ? [] : [cut(sentence)];
  return [...head, ...body].join("\n\n");
}

/**
 * A wa.me link that opens a chat with the worksheet already written in it.
 * Hebrew costs six characters a letter once encoded, and a link that long is
 * cut short by some phones, so answers are clipped here and only here. The
 * English sheet passes "en" for its own first line, with the same limits.
 */
export function whatsappSheetUrl(sentence: string, lines: SheetLine[], lang: Lang = "he"): string {
  const opener = lang === "he" ? WHATSAPP_OPENER_SHEET : WHATSAPP_OPENER_SHEET_EN;
  const whole = `${opener}\n\n${sheetText(sentence, lines, SHEET_ANSWER_MAX)}`;
  // The whole message is cut without flattening its line breaks.
  const text =
    whole.length <= SHEET_TEXT_MAX
      ? whole
      : `${whole.slice(0, SHEET_TEXT_MAX - 1).trimEnd()}…`;
  return `https://wa.me/${WHATSAPP_INTL}?text=${encodeURIComponent(text)}`;
}

/**
 * A wa.me link with no number, so WhatsApp asks whom to send it to and the
 * person can pick their own chat (2026-11-26). It carries the same sheet and
 * the page's address, for coming back to it after a break. No opener: the
 * message is to themselves, and it must not be counted as a chat with Erez.
 */
export function whatsappSelfUrl(sentence: string, lines: SheetLine[], pageUrl: string): string {
  const tail = pageUrl ? `\n\n${pageUrl}` : "";
  const sheet = sheetText(sentence, lines, SHEET_ANSWER_MAX);
  const room = SHEET_TEXT_MAX - tail.length;
  const body = sheet.length <= room ? sheet : `${sheet.slice(0, room - 1).trimEnd()}…`;
  return `https://wa.me/?text=${encodeURIComponent(`${body}${tail}`)}`;
}

export const LINKEDIN_URL = "https://www.linkedin.com/in/erez-tal-shir/";

/**
 * 9,195 followers on 2026-12-28, from his own profile page; 9,000+ on
 * 2026-12-23, as Erez reported it.
 * 8,761 on 2026-12-02, read from LinkedIn's own analytics export
 * ("Total followers on 12/2/2026"); earlier: 8,500+ on 2026-11-29 as Erez
 * reported it, 7,538 on 2026-10-01. Stated as a floor so the line stays true
 * while the number grows and nobody has to remember to edit it.
 */
export const LINKEDIN_FOLLOWERS: Record<Lang, string> = {
  he: "מעל 9,100 עוקבים בלינקדאין",
  en: "9,100+ followers on LinkedIn",
};

/**
 * The weekly question as a LinkedIn newsletter: the second channel of the same
 * newsletter as the mail sign up in WeeklyQuestion. 811 subscribers on
 * 2026-12-28, from the newsletter's own page. They subscribed on LinkedIn, not
 * by mail, so every line that uses the number says LinkedIn. A floor, as above.
 */
export const LINKEDIN_NEWSLETTER_URL = "https://www.linkedin.com/newsletters/7542732295082958848/";

export const LINKEDIN_SUBSCRIBERS_HE = "מעל 800 מנויים";

export const LINKEDIN_NEWSLETTER: Record<Lang, string> = {
  he: `${LINKEDIN_SUBSCRIBERS_HE} לניוזלטר שלי בלינקדאין`,
  en: "800+ subscribers to my LinkedIn newsletter, in Hebrew",
};

/**
 * "Members reached" in the same export, 2025-12-03 to 2026-12-02: 128,777
 * distinct LinkedIn members saw at least one post (624,499 impressions).
 * This is the content signal; the follower count mostly tracks connections.
 * It covers a rolling year, so it can go down: refresh it from each yearly
 * export, and change the wording if it does.
 */
export const LINKEDIN_REACH: Record<Lang, string> = {
  he: "128 אלף אנשים ראו את הפוסטים שלי בשנה האחרונה",
  en: "128,000 people saw my posts in the past year",
};
