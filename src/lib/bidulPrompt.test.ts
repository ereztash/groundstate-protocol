import { describe, expect, it } from "vitest";
import {
  BACK_TO_ASKING,
  GENERAL_LIST,
  PROMPT_QUESTIONS,
  READ_ALOUD,
  REFUSAL,
  SIGNATURE,
  SKIP,
  bidulPrompt,
} from "./bidulPrompt";
import { LABELS, QUESTIONS, SENTENCE_Q, generalWordNote } from "./bidulQuestions";
import { uniqueGeneralWords } from "./generalWords";

/**
 * The text a reader pastes into a chat asks what /bidul asks. These hold the
 * two together, so a question reworded on the page is reworded in the text,
 * and a word the page marks is a word the chat is told to quote.
 */
const text = bidulPrompt();

describe("the five questions as a text for a chat", () => {
  it("asks the page's five questions, word for word and in the page's order", () => {
    const asked = [...QUESTIONS, SENTENCE_Q].map((q) => q.ask);
    expect(PROMPT_QUESTIONS.map((q) => q.ask)).toEqual(asked);
    let from = -1;
    asked.forEach((ask, i) => {
      const at = text.indexOf(`שאלה ${i + 1}: ${ask}`);
      expect(at).toBeGreaterThan(from);
      from = at;
    });
  });

  it("gives every question a note, and none of them speaks about a page or a row", () => {
    for (const q of PROMPT_QUESTIONS) {
      expect(q.note.length).toBeGreaterThan(10);
      expect(text).toContain(`הערה: ${q.note}`);
      expect(q.note).not.toMatch(/הדף|השורה/);
    }
  });

  it("names the page's four rows for the answers it hands back", () => {
    for (const label of LABELS) expect(text).toContain(`"${label}"`);
  });

  it("lists only words the page itself marks as general", () => {
    expect(new Set(GENERAL_LIST).size).toBe(GENERAL_LIST.length);
    for (const word of GENERAL_LIST) {
      expect(uniqueGeneralWords(`כתבתי ${word} בתשובה`), word).toHaveLength(1);
      expect(text).toContain(word);
    }
  });

  it("quotes a general word back in the page's own words", () => {
    expect(text).toContain(generalWordNote("[המילה]"));
  });

  it("tells the chat to refuse a wording, and what to answer when asked for one", () => {
    expect(text).toContain("לא לנסח בשבילי שום דבר");
    expect(text).toContain(`"${REFUSAL}"`);
    expect(text).toContain(`"${SKIP}"`);
  });

  it("ends the page it hands back with the two closing lines, and starts at the first question", () => {
    expect(text.indexOf(READ_ALOUD)).toBeGreaterThan(0);
    expect(text.indexOf(SIGNATURE)).toBeGreaterThan(text.indexOf(READ_ALOUD));
    expect(text.endsWith("להתחיל עכשיו, בשאלה 1 בלבד.")).toBe(true);
  });

  it("keeps the way back short enough to type", () => {
    expect(BACK_TO_ASKING.split(" ").length).toBeLessThanOrEqual(4);
  });

  it("says nothing about payment", () => {
    expect(text).not.toMatch(/תשלום|לשלם|בחינם|חינם|ללא עלות|בלי עלות|מחיר|הנחה/);
  });
});
