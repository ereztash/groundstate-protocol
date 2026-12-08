import type { InsightSection } from "@/data/insightSections";

// The English library's sections, in a module of their own (3.12) so the
// Hebrew index does not carry them, and no shared chunk is added to the
// import map in the initial payload.
/**
 * /en/insights by the same four questions (3.12, the whole site in English).
 * Each English article carries the Hebrew article's section and order, so the
 * two libraries keep one shape. The way on from the offer, pricing and
 * outreach sections goes to the four stages on /en/protocol, as the Hebrew
 * sections go to /protocol.
 */
const STAGES_EN = "/en/protocol/#stages-title";

export const insightSectionsEn: InsightSection[] = [
  {
    id: "bidul",
    question: "Why would they choose me?",
    title: "Differentiation and wording: how to explain what you do differently",
    subtitle:
      "When you have experience and happy clients, and still find it hard to say in one sentence why they choose you.",
  },
  {
    id: "offer",
    question: "What exactly do I offer?",
    title: "Value proposition and product: what the client really buys from you",
    subtitle:
      "How to take work you have already done and put into words what the next client gets, in words they understand.",
    more: {
      question: "How does this become an offer you can send?",
      label: "To the four stages of the program",
      to: STAGES_EN,
    },
  },
  {
    id: "pricing",
    question: "How much do I charge?",
    title: "Pricing: how to set a price and explain to the client what they pay for",
    subtitle: "How to decide what the price includes, what it rests on, and when to update it for existing clients.",
    more: {
      question: "How do you connect what the client gets with the price?",
      label: "To the four stages of the program",
      to: STAGES_EN,
    },
  },
  {
    id: "outreach",
    question: "Who do I reach out to, and how?",
    title: "Clients and outreach: how to reach the clients who fit you",
    subtitle:
      "How to choose who to reach out to and what to write, even when inquiries already come from people who fit your work less.",
    more: {
      question: "How do you prepare five outreach messages with an offer you have already written?",
      label: "To the four stages of the program",
      to: STAGES_EN,
    },
  },
  {
    id: "howto",
    question: "What does it look like in practice?",
    title: "How it's done: full examples",
    subtitle: "Whole documents, as they are sent to a client, with a short note on each part.",
    more: {
      question: "Want to build yours on a real client?",
      label: "To the four stages of the program",
      to: STAGES_EN,
    },
  },
];
