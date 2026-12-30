/**
 * The saved sheet of the five questions, shared by /bidul and by the first
 * question on the home page (30.12.2026). Both read and write the same sheet
 * in this browser, so an answer begun on the home page waits on /bidul.
 * Nothing here sends anything anywhere.
 */

/** The questions that build up to the sentence. */
export const COUNT = 4;
/** The step after them: the sentence, which is the fifth question. */
export const SENTENCE = COUNT;
export const TOTAL = COUNT + 1;
export const LIMIT = 600;
/**
 * v1 held five answers in another order; it is not read back into this one.
 * The two ways came later inside v2, so a v2 sheet saved before them is read
 * back as the long way when anything was written in it.
 */
export const KEY = "cor.bidul.v2";
/** Not chosen yet, the one question, or all five. */
export type Route = "" | "one" | "five";

export type State = {
  route: Route;
  /** The answer on the short way. */
  quick: string;
  /** ISO time the short way's sheet was taken out, empty until then. */
  quickAt: string;
  /** 0 to 3 is a question, 4 is the sentence. */
  step: number;
  answers: string[];
  sentence: string;
  /** ISO time the sheet was taken out, empty until then. */
  doneAt: string;
};

export const EMPTY: State = {
  route: "",
  quick: "",
  quickAt: "",
  step: 0,
  answers: ["", "", "", ""],
  sentence: "",
  doneAt: "",
};

export type Question = { ask: string; why: string };

/** The first of the five: what they already say today. Asked here and there in the same words. */
export const FIRST_Q: Question = {
  ask: "מה אתם עושים ללקוח? כתבו את זה כמו שאתם אומרים את זה היום.",
  why: "אפשר להדביק מהפרופיל או מהאתר, ואפשר גם לדלג. גם בפגישה אני מתחיל ממה שכבר כתבתם לעצמכם.",
};

/** What was saved in this browser, or null. Anything malformed is dropped. */
export function readSaved(): State | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<State>;
    if (!Array.isArray(v.answers) || v.answers.length !== COUNT) return null;
    const text = (t: unknown, max = LIMIT) => (typeof t === "string" ? t.slice(0, max) : "");
    const step =
      typeof v.step === "number" && v.step >= 0 && v.step <= SENTENCE
        ? Math.floor(v.step)
        : 0;
    const answers = v.answers.map((a) => text(a));
    const sentence = text(v.sentence);
    const doneAt = text(v.doneAt, 40);
    const wrote = answers.some((a) => a.trim() !== "") || sentence.trim() !== "" || doneAt !== "";
    const route: Route =
      v.route === "one" || v.route === "five" || v.route === ""
        ? v.route
        : wrote
          ? "five"
          : "";
    return {
      route,
      quick: text(v.quick),
      quickAt: text(v.quickAt, 40),
      step,
      answers,
      sentence,
      doneAt,
    };
  } catch {
    return null;
  }
}

/**
 * What the home page may do with a saved sheet: nothing was written yet, only
 * the first answer was (so its field opens with it), or the reader is already
 * further on, and then the home page points back to the sheet and leaves it be.
 */
export function savedAtHome(saved: State | null): { first: string; further: boolean } {
  if (!saved) return { first: "", further: false };
  const further =
    saved.route === "one" ||
    saved.quick.trim() !== "" ||
    saved.doneAt !== "" ||
    saved.sentence.trim() !== "" ||
    saved.answers.slice(1).some((a) => a.trim() !== "");
  return { first: further ? "" : saved.answers[0], further };
}

/**
 * Keeps the first answer from the home page. The sheet then opens on the
 * second question. An emptied field clears it, so /bidul opens on the choice.
 */
export function saveFirstAnswer(text: string): void {
  try {
    if (text.trim() === "") {
      window.localStorage.removeItem(KEY);
      return;
    }
    const state: State = {
      ...EMPTY,
      route: "five",
      step: 1,
      answers: [text.slice(0, LIMIT), ...EMPTY.answers.slice(1)],
    };
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Private mode or a full store: /bidul opens on an empty sheet.
  }
}
