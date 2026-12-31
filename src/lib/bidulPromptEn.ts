/**
 * The five questions as one text to paste into a chat, in English
 * (31.12.2026). The twin of bidulPrompt.ts, meaning for meaning: the chat is
 * told to do what /en/bidul does and nothing more. It asks the questions one
 * at a time in their fixed order, word for word, quotes a general word back
 * once, and hands back only what the person wrote. It is told not to phrase
 * anything, for the reason the Hebrew file gives.
 *
 * The text is written in the person's own voice, since they are the one who
 * pastes it. The questions, the row names and the note on a general word come
 * from src/data/en/bidul.ts, so the page and the chat never ask two different
 * things.
 */
import { LABELS, QUESTIONS, SENTENCE_Q, generalWordNote } from "@/data/en/bidul";

/**
 * The fixed list of generalWordsEn.ts, written out for a reader. Each entry is
 * caught by that list (bidulPromptEn.test.ts holds the two together).
 */
export const GENERAL_LIST = [
  "professional",
  "professionalism",
  "unique",
  "quality",
  "high quality",
  "personalized",
  "personal attention",
  "personal touch",
  "personal service",
  "reliable",
  "trustworthy",
  "dedicated",
  "committed",
  "thorough",
  "meticulous",
  "attention to detail",
  "experienced",
  "years of experience",
  "extensive experience",
  "expert",
  "expertise",
  "passionate",
  "passion",
  "caring",
  "solutions",
  "holistic",
  "innovative",
  "creative",
  "precise",
  "tailored",
  "customized",
  "bespoke",
  "comprehensive",
  "genuine",
  "authentic",
  "results-driven",
  "proven results",
  "flexible",
  "attentive",
  "responsive",
  "patience",
  "empathetic",
  "excellent",
  "outstanding",
  "exceptional",
  "efficient",
  "seamless",
  "added value",
  "go the extra mile",
  "above and beyond",
  "outside the box",
  "from the heart",
  "great service",
  "track record",
  "world-class",
  "hands-on",
  "end-to-end",
  "customer-focused",
];

/**
 * The page leaves a listed word alone where it names a person or a job and
 * claims nothing ("another professional", which the fourth question itself
 * says). The chat is told the same, in one line.
 */
export const NOT_GENERAL =
  'A word that only names a person or a job, as in "another professional" or "quality control", does not count.';

/** What the chat answers when it is asked to write the sentence itself. */
export const REFUSAL =
  "The sentence has to come from your own words. You can pick words you have already written above.";

/** The word that skips the first question. */
export const SKIP = "skip";

/** What the person writes when the chat starts phrasing for them anyway. */
export const BACK_TO_ASKING = "Only ask, don't write.";

/** The last two lines of the page the chat hands back. */
export const READ_ALOUD =
  "Before you use the sentence, read it aloud to one person who knows your work, and ask them what they heard.";
export const SIGNATURE = "The five questions, Erez Tal-Shir. corsys.co.il/en/bidul";

/**
 * The note under each question. The sheet's own notes, except where the sheet
 * speaks as Erez or about itself: a chat is not in his sessions, and it has no
 * empty row to come back to.
 */
const NOTES = [
  "You can paste it from your profile or your website, or skip it.",
  QUESTIONS[1].why,
  QUESTIONS[2].why,
  QUESTIONS[3].why,
  "You can use words you have already written above. You can also stop here and come back to this conversation tomorrow.",
];

/** The five questions with their notes, as the chat is to ask them. */
export const PROMPT_QUESTIONS = [...QUESTIONS, SENTENCE_Q].map((q, i) => ({
  ask: q.ask,
  note: NOTES[i],
}));

/** The whole text, ready to paste. */
export function bidulPromptEn(): string {
  const questions = PROMPT_QUESTIONS.map(
    (q, i) => `Question ${i + 1}: ${q.ask}\nNote: ${q.note}`
  ).join("\n\n");
  const labels = LABELS.map((l) => `"${l}"`).join(", ");

  return [
    "I have a business, and I want to write, in my own words, why clients choose me in particular.",
    "In this conversation, only ask me five questions, and write nothing for me. The questions were written by Erez Tal-Shir, a business consultant for freelancers. He asks them in differentiation sessions, and their order is fixed.",
    [
      "The rules:",
      "1. Ask one question per message, in order, in the words written here and with the note under it. Wait for my answer before the next question.",
      `2. Phrase nothing for me: not a sentence, not a summary, not an improved version and not an example of an answer. Even if I ask. If I ask, answer in these exact words and add nothing of your own: "${REFUSAL}" Then ask again the question we stopped at.`,
      "3. Do not praise my answers, do not rate them and do not interpret them. After an answer, go straight to the next question.",
      `4. If my answer to question 2, 3, 4 or 5 has a word from the list of general words, quote it and ask once, before the next question: ${generalWordNote("[the word]")} In question 5 too: ask it before you give me the page. After I answer, move on, even if such a word is still there.`,
      `5. Question 1 may be skipped. If I write "${SKIP}", go to question 2.`,
    ].join("\n"),
    `The list of general words, in any form of them: ${GENERAL_LIST.join(", ")}. ${NOT_GENERAL}`,
    `The questions:\n\n${questions}`,
    [
      "After my answer to question 5, give me back one page and add nothing to it:",
      "- At the top of the page, the sentence I wrote in question 5, word for word. If I wrote another sentence after a note on a general word, only the last sentence.",
      `- Under it, my answers to questions 1 to 4, in full and word for word, every sentence of them, each under its heading: ${labels}. What I answered to a note on a general word in questions 2 to 4 joins the answer to that question. A message in which I asked you to write for me is not an answer and stays off the page. If I skipped question 1, the page starts from "${LABELS[1]}", and the heading "${LABELS[0]}" is not on it.`,
      "- A word from the list that is still in my own sentences on the page, in bold. The headings and the two closing lines stay as they are, with nothing in bold.",
      "- At the end of the page, these two lines as they are:",
      READ_ALOUD,
      SIGNATURE,
    ].join("\n"),
    "Start now, with question 1 only.",
  ].join("\n\n");
}
