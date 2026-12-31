/**
 * The five questions as one text to paste into a chat (31.12.2026).
 *
 * The chat is told to do what /bidul does and nothing more: ask the questions
 * one at a time in their fixed order, word for word, quote a general word back
 * once, and hand back only what the person wrote. It is told not to phrase
 * anything, because in the sessions the questions come from, a wording offered
 * to the client was at times turned down on the spot, and a chat left to
 * itself offers one in its first reply.
 *
 * The text is written in the person's own voice, since they are the one who
 * pastes it, and in infinitives, so it reads the same for anyone. The
 * questions and the row names come from bidulQuestions.ts, so the page and the
 * chat never ask two different things.
 */
import { LABELS, QUESTIONS, SENTENCE_Q, generalWordNote } from "@/lib/bidulQuestions";

/**
 * The fixed list of generalWords.ts, written out for a reader. Each entry is
 * caught by that list (bidulPrompt.test.ts holds the two together).
 */
export const GENERAL_LIST = [
  "מקצועי",
  "מקצועיות",
  "מיוחד",
  "ייחודי",
  "איכותי",
  "איכות",
  "אישי",
  "יחס אישי",
  "אמין",
  "מסור",
  "יסודי",
  "מנוסה",
  "מומחה",
  "מומחיות",
  "זמין",
  "אכפתי",
  "פתרונות",
  "הוליסטי",
  "חדשני",
  "יצירתי",
  "מדויק",
  "מותאם אישית",
  "מקיף",
  "אמיתי",
  "תוצאות",
  "מענה",
  "אותנטי",
  "גמיש",
  "קשוב",
  "הקשבה",
  "סבלני",
  "אנושי",
  "מעולה",
  "מצוין",
  "מהיר",
  "יעיל",
  "אחריות",
  "מחויב",
  "אהבה",
  "ערך מוסף",
  "נותן ערך",
  "ראש גדול",
  "גובה העיניים",
  "יורד לפרטים",
  "מחוץ לקופסה",
  "שנות ניסיון",
  "ניסיון רב",
  "מכל הלב",
  "הכי טוב",
  "שירות טוב",
];

/** What the chat answers when it is asked to write the sentence itself. */
export const REFUSAL = "המשפט צריך לצאת מהמילים שלכם. אפשר לבחור מילים שכבר כתבתם למעלה.";

/** The word that skips the first question. */
export const SKIP = "לדלג";

/** What the person writes when the chat starts phrasing for them anyway. */
export const BACK_TO_ASKING = "רק לשאול, לא לנסח.";

/** The last two lines of the page the chat hands back. */
export const READ_ALOUD =
  "לפני שאתם משתמשים במשפט, הקריאו אותו לאדם אחד שמכיר את העבודה שלכם, ושאלו אותו מה הוא שמע.";
export const SIGNATURE = "חמש השאלות, ארז טל-שיר. corsys.co.il/bidul";

/**
 * The note under each question. The sheet's own notes, except where the sheet
 * speaks as Erez or about itself: a chat is not in his sessions, and it has no
 * blank row to come back to.
 */
const NOTES = [
  "אפשר להדביק מהפרופיל או מהאתר, ואפשר גם לדלג.",
  QUESTIONS[1].why,
  QUESTIONS[2].why,
  QUESTIONS[3].why,
  "אפשר להשתמש במילים שכבר כתבתם למעלה. אפשר גם לעצור כאן ולחזור לשיחה מחר.",
];

/** The five questions with their notes, as the chat is to ask them. */
export const PROMPT_QUESTIONS = [...QUESTIONS, SENTENCE_Q].map((q, i) => ({
  ask: q.ask,
  note: NOTES[i],
}));

/** The whole text, ready to paste. */
export function bidulPrompt(): string {
  const questions = PROMPT_QUESTIONS.map(
    (q, i) => `שאלה ${i + 1}: ${q.ask}\nהערה: ${q.note}`
  ).join("\n\n");
  const labels = LABELS.map((l) => `"${l}"`).join(", ");

  return [
    "יש לי עסק, ואני רוצה לכתוב במילים שלי למה לקוחות בוחרים דווקא בי.",
    "בשיחה הזאת צריך רק לשאול אותי חמש שאלות, ולא לכתוב בשבילי שום דבר. את השאלות כתב ארז טל-שיר, יועץ עסקי לעצמאים. הוא שואל אותן בפגישות בידול, והסדר שלהן קבוע.",
    [
      "הכללים:",
      "1. לשאול שאלה אחת בכל הודעה, לפי הסדר, במילים שכתובות כאן ועם ההערה שמתחתיה. לחכות לתשובה שלי לפני השאלה הבאה.",
      `2. לא לנסח בשבילי שום דבר: לא משפט, לא סיכום, לא גרסה משופרת ולא דוגמה לתשובה. גם אם אבקש. אם אבקש, לענות רק: "${REFUSAL}" ולחזור לשאלה שבה עצרנו.`,
      "3. לא להחמיא לתשובות, לא להעריך אותן ולא לפרש אותן. אחרי תשובה עוברים ישר לשאלה הבאה.",
      `4. אם בתשובה שלי לשאלה 2, 3, 4 או 5 יש מילה מרשימת המילים הכלליות, לצטט אותה ולשאול פעם אחת, לפני השאלה הבאה: ${generalWordNote("[המילה]")} אחרי שעניתי ממשיכים הלאה, גם אם נשארה מילה כזאת.`,
      `5. על שאלה 1 מותר לדלג. אם כתבתי "${SKIP}", עוברים לשאלה 2.`,
    ].join("\n"),
    `רשימת המילים הכלליות, בכל הטיה שלהן: ${GENERAL_LIST.join(", ")}.`,
    `השאלות:\n\n${questions}`,
    [
      "אחרי התשובה לשאלה 5, להחזיר לי דף אחד ולא להוסיף עליו שום דבר:",
      "- בראש הדף, המשפט שכתבתי בשאלה 5, מילה במילה. אם אחרי הערה על מילה כללית כתבתי משפט אחר, רק המשפט האחרון.",
      `- מתחתיו התשובות שלי לשאלות 1 עד 4, מילה במילה, כל אחת תחת הכותרת שלה: ${labels}. מה שעניתי על הערה על מילה כללית בשאלות 2 עד 4 מצטרף לתשובה של אותה שאלה. שאלה שדילגתי עליה לא מופיעה.`,
      "- מילה מהרשימה שנשארה בדף, להדגיש.",
      "- בסוף הדף, שתי השורות האלה כמו שהן:",
      READ_ALOUD,
      SIGNATURE,
    ].join("\n"),
    "להתחיל עכשיו, בשאלה 1 בלבד.",
  ].join("\n\n");
}
