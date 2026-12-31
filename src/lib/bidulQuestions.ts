/**
 * The five questions, in one place (31.12.2026): /bidul asks them on a sheet,
 * and /bidul/prompt hands the same words to a chat. Kept out of bidulSheet.ts,
 * which the home page loads on every visit for the first question alone.
 */
import { FIRST_Q, type Question } from "@/lib/bidulSheet";

/**
 * The four questions before the sentence, in the approved order of states:
 * what is said today, one client and one real thing, the act and what was
 * seen, and the other professional, asked about the client's side.
 */
export const QUESTIONS: Question[] = [
  FIRST_Q,
  {
    ask: "חשבו על לקוח אחד ועל דבר אחד ששלחתם לו או עשיתם איתו. אם הייתי שואל את הלקוח הזה מה עשיתם בשבילו, מה הוא היה אומר?",
    why: "כדאי לפתוח משהו אמיתי ששלחתם לו, הצעה, מצגת או הודעה. אם עוד אין לקוח, חשבו על מישהו שעבד איתכם באמת.",
  },
  {
    ask: "איזו מילה אחת ממה שהוא היה אומר הכי נכונה? מה עשיתם באותו רגע, ומה ראיתם שגרם לכם לעשות את זה?",
    why: "מספיק רגע אחד, גם קטן.",
  },
  {
    ask: "אם איש מקצוע אחר היה מטפל באותו לקוח ובאותה בעיה, מה היה שונה אצל הלקוח?",
    why: "כתבו את זה מהצד של הלקוח, מה היה קורה אצלו.",
  },
];

/** The fifth question, the sentence, asked only after the four. */
export const SENTENCE_Q: Question = {
  ask: "כתבו את זה במשפט אחד, כאילו אני לקוח שלא מאמין לזה.",
  why: "אפשר להשתמש במילים שכבר כתבתם למעלה. אפשר גם להשאיר ריק ולחזור מחר.",
};

/** The short name of each row, on the sheet and in the message that carries it. */
export const LABELS = [
  "מה שכתוב היום",
  "לקוח אחד ודבר אחד",
  "מה עשיתי ומה ראיתי",
  "מה היה שונה אצל איש מקצוע אחר",
];

/** What the page says when it quotes a general word back. */
export function generalWordNote(word: string): string {
  return `כתבתם "${word}". גם מישהו אחר מהתחום היה כותב את זה. מה זה אומר אצלכם, בדוגמה אחת?`;
}
