/**
 * The English copy of the five-questions sheet, /en/bidul (3.12). It
 * translates src/pages/Bidul.tsx and the /bidul parts of src/lib/clients.ts,
 * meaning for meaning: the same questions in the same order, nothing promised
 * that the Hebrew page does not promise, nothing left out.
 *
 * Client words are translated and the page says so:
 *
 * - The voices are unbroken runs of the English translations already on the
 *   English home page (testimonialsEn in src/data/en/landing.ts), with the
 *   same name, credential and LinkedIn link. A test fails if one of
 *   them drifts from its source by a single character (src/lib/bidulEn.test.ts).
 * - The session lines carry no name, credential, link or date, the same rule
 *   as their Hebrew originals. The test checks that nothing was added.
 *
 * House rules hold here too: no "!" in Erez's own sentences, no em or en
 * dashes (src/lib/noDashes.test.ts scans this file), no hype words, and no
 * word on payment.
 */
import type { ClientExcerpt, SessionTurn } from "@/lib/clients";

export type Question = { ask: string; why: string };

/**
 * The four questions before the sentence, in the approved order of states:
 * what is said today, one client and one real thing, the act and what was
 * seen, and the other professional, asked about the client's side.
 */
export const QUESTIONS: Question[] = [
  {
    ask: "What do you do for a client? Write it the way you say it today.",
    why: "You can paste it from your profile or your website, or skip it. In a session, too, I start from what you have already written about yourself.",
  },
  {
    ask: "Think of one client and one thing you sent them or did with them. If I asked that client what you did for them, what would they say?",
    why: "It helps to open something real you sent them: a proposal, a deck or a message. If you don't have a client yet, think of someone who really worked with you.",
  },
  {
    ask: "Of what they would say, which one word is the most true? What did you do in that moment, and what did you see that made you do it?",
    why: "One moment is enough, even a small one.",
  },
  {
    ask: "If another professional had handled the same client and the same problem, what would have been different for the client?",
    why: "Write it from the client's side: what would have happened for them.",
  },
];

/** The fifth question, the sentence, asked only after the four. */
export const SENTENCE_Q: Question = {
  ask: "Write it in one sentence, as if I were a client who doesn't believe it.",
  why: "You can use words you have already written above. You can also leave it empty and come back tomorrow.",
};

/** The short way's one question: the fourth, with its client folded in. */
export const ONE_Q: Question = {
  ask: "Think of one client and one thing you did for them. If another professional had handled the same client and the same problem, what would have been different for the client?",
  why: "Write it from the client's side: what would have happened for them. It helps to open something real you sent them: a proposal, a deck or a message.",
};

/** The short name of each row, on the sheet and in the message that carries it. */
export const LABELS = [
  "What it says today",
  "One client and one thing",
  "What I did and what I saw",
  "What would be different with another professional",
];

/** The last row's name in the list of the five. */
export const SENTENCE_LABEL = "The sentence, in your own words";

/** The words on the draft in the hero. Each one is in the fixed list. */
export const DRAFT_WORDS = ["professional", "personal attention", "high quality", "years of experience"];

/**
 * What the page says when it quotes a general word back. In one place since
 * 31.12, when /en/bidul/prompt began handing the same words to a chat.
 */
export function generalWordNote(word: string): string {
  return `You wrote "${word}". Someone else in your field would write that too. What does it mean in your work, in one example?`;
}

/** Shown beside every translated client line. */
export const TRANSLATED = "Translated from Hebrew.";

/**
 * The same three voices as the Hebrew page, keyed the same way, each an
 * unbroken run of the English translation of that person's recommendation.
 */
export const worksheetVoicesEn = {
  ownWords: {
    text: "Erez didn't try to produce a marketing message for me that sounds good on paper. He made sure the message was truly mine, in my own words, one I can stand behind and feel whole with.",
    attribution: "Cherut Dror",
    credential: "CRM and AI consultant (Microsoft Dynamics 365)",
    linkedin: "https://www.linkedin.com/in/cherut-dror-315a34197/",
  },
  alreadyThere: {
    text: "What impressed us most was his ability to identify the stories and strengths we already had, and to help us bring them out in a clear and practical way, without trying to dress us in messages that don't fit us.",
    attribution: "Shachar Pick",
    credential: "COO and Co-Founder at Pick.AI",
    linkedin: "https://www.linkedin.com/in/shachar-pick/",
  },
  betweenLines: {
    text: "One of the most impressive things about working with Erez is his ability to listen deeply, to pick up what lies between the lines, and to reflect it back in a way that helps put order into insights, thoughts, and personal and professional experiences.",
    attribution: "Cherut Dror",
    credential: "CRM and AI consultant (Microsoft Dynamics 365)",
    linkedin: "https://www.linkedin.com/in/cherut-dror-315a34197/",
  },
} satisfies Record<string, ClientExcerpt>;

/**
 * The two session moments, translated into plain spoken English, with the
 * spoken repeats and the "uh" kept. Same order, same speakers, same gap.
 */
export const sessionMomentsEn: SessionTurn[][] = [
  [
    {
      who: "erez",
      text: "Stop saying that's just the right way to do it, because I think that's where, uh, there's a differentiation hiding that we need to take a moment to find.",
    },
    {
      who: "client",
      later: true,
      text: "Like, I kind of treat it as obvious, but it isn't obvious to everyone.",
    },
  ],
  [
    { who: "client", text: "It sharpens my history into my unique value." },
    { who: "erez", text: "To me that sentence is worth, worth everything." },
  ],
];

/** The real answers beside the two ways to start, translated the same way. */
export const routeExamplesEn: { one: SessionTurn[]; five: SessionTurn[] } = {
  one: [
    {
      who: "client",
      text: "Another professional who came in instead of me might have solved their problem, but they wouldn't have understood how he solved their problem.",
    },
  ],
  five: [
    {
      who: "client",
      text: "Basically, I understood in depth both the processes they run and the people.",
    },
  ],
};
