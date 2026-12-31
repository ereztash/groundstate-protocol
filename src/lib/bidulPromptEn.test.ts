import { describe, expect, it } from "vitest";
import {
  BACK_TO_ASKING,
  GENERAL_LIST,
  NOT_GENERAL,
  PROMPT_QUESTIONS,
  READ_ALOUD,
  REFUSAL,
  SIGNATURE,
  SKIP,
  bidulPromptEn,
} from "./bidulPromptEn";
import { PROMPT_QUESTIONS as HEBREW_QUESTIONS, GENERAL_LIST as HEBREW_LIST } from "./bidulPrompt";
import { LABELS, QUESTIONS, SENTENCE_Q, generalWordNote } from "@/data/en/bidul";
import { uniqueGeneralWords } from "./generalWordsEn";

/**
 * The English text a reader pastes into a chat asks what /en/bidul asks. These
 * hold the two together, as bidulPrompt.test.ts does in Hebrew, and hold the
 * English text to the shape of the Hebrew one.
 */
const text = bidulPromptEn();

describe("the five questions as a text for a chat, in English", () => {
  it("asks the page's five questions, word for word and in the page's order", () => {
    const asked = [...QUESTIONS, SENTENCE_Q].map((q) => q.ask);
    expect(PROMPT_QUESTIONS.map((q) => q.ask)).toEqual(asked);
    let from = -1;
    asked.forEach((ask, i) => {
      const at = text.indexOf(`Question ${i + 1}: ${ask}`);
      expect(at).toBeGreaterThan(from);
      from = at;
    });
  });

  it("asks as many questions as the Hebrew text, with a note under each", () => {
    expect(PROMPT_QUESTIONS).toHaveLength(HEBREW_QUESTIONS.length);
    expect(GENERAL_LIST.length).toBeGreaterThanOrEqual(HEBREW_LIST.length);
  });

  it("gives every question a note, and none of them speaks as Erez or about a page or a row", () => {
    for (const q of PROMPT_QUESTIONS) {
      expect(q.note.length).toBeGreaterThan(10);
      expect(text).toContain(`Note: ${q.note}`);
      expect(q.note).not.toMatch(/\b(page|sheet|row|session|I)\b/);
    }
  });

  it("names the page's four rows for the answers it hands back", () => {
    for (const label of LABELS) expect(text).toContain(`"${label}"`);
  });

  it("lists only words the page itself marks as general", () => {
    expect(new Set(GENERAL_LIST).size).toBe(GENERAL_LIST.length);
    for (const word of GENERAL_LIST) {
      expect(uniqueGeneralWords(`I wrote ${word} in my answer`), word).toEqual([word]);
      expect(text).toContain(word);
    }
  });

  it("leaves alone what the page leaves alone, and says so with the page's own cases", () => {
    expect(text).toContain(NOT_GENERAL);
    expect(uniqueGeneralWords("another professional would have sent a template")).toEqual([]);
    expect(uniqueGeneralWords("she works in quality control")).toEqual([]);
  });

  it("quotes a general word back in the page's own words", () => {
    expect(text).toContain(generalWordNote("[the word]"));
  });

  it("tells the chat to refuse a wording, and what to answer when asked for one", () => {
    expect(text).toContain("Phrase nothing for me");
    expect(text).toContain(`"${REFUSAL}"`);
    expect(text).toContain(`"${SKIP}"`);
  });

  // Each of these lines was added after a scripted conversation with a model
  // went wrong without it: a reworded refusal, a dropped sentence, a heading
  // set in bold, a general word in the last sentence that went unasked, a
  // request to write that landed on the page as an answer, and a heading left
  // standing over a skipped question.
  it("keeps the lines the conversations with a model asked for", () => {
    expect(text).toContain("answer in these exact words and add nothing of your own");
    expect(text).toContain("in full and word for word, every sentence of them");
    expect(text).toContain("The headings and the two closing lines stay as they are, with nothing in bold.");
    expect(text).toContain("In question 5 too: ask it before you give me the page.");
    expect(text).toContain("A message in which I asked you to write for me is not an answer and stays off the page.");
    expect(text).toContain(`If I skipped question 1, the page starts from "${LABELS[1]}", and the heading "${LABELS[0]}" is not on it.`);
  });

  it("ends the page it hands back with the two closing lines, and starts at the first question", () => {
    expect(text.indexOf(READ_ALOUD)).toBeGreaterThan(0);
    expect(text.indexOf(SIGNATURE)).toBeGreaterThan(text.indexOf(READ_ALOUD));
    expect(SIGNATURE).toContain("corsys.co.il/en/bidul");
    expect(text.endsWith("Start now, with question 1 only.")).toBe(true);
  });

  it("keeps the way back short enough to type", () => {
    expect(BACK_TO_ASKING.split(" ").length).toBeLessThanOrEqual(4);
  });

  it("has no Hebrew, no exclamation mark, and nothing about payment", () => {
    expect(text).not.toMatch(/[\u0590-\u05FF]/);
    expect(text).not.toContain("!");
    expect(text).not.toMatch(/\bfree\b|\bpay(s|ing|ment)?\b|\bprice[sd]?\b|\bdiscount\b|\bcost\b|\bcharge\b/i);
  });
});
