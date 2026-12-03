import type { EvidenceLevel } from "@/lib/evidence";
import { outreachCount, type StageNumber } from "@/data/sprint-stages";

/**
 * /en/protocol (3.12, the whole site in English): the methodology page's text
 * in English. Imported only by Methodology and the components it alone uses,
 * so it ships in that page's chunk and nowhere else. Two things it does not
 * import on purpose:
 *  - data/en/landing.ts: a second importer would split it into a shared chunk,
 *    and the new chunk's name would go into the import map in the initial
 *    payload, which holds a ceiling. The guarantee clause and the client
 *    credits are repeated here instead, and src/data/protocolEn.test.ts fails when they
 *    drift from the English home page.
 *  - GuaranteeBlock: it is part of the initial payload, so the English page
 *    renders the same clause from here without touching it.
 *
 * Every line translates the Hebrew page. No word on payment (2.12): the
 * Hebrew page says the fit call costs nothing, and the English one describes
 * the call by what happens in it.
 */

/** The fields of a stage the stepper and the scroll trace read. */
export type StageText = {
  number: StageNumber;
  name: string;
  verb: string;
  buyerTitle: string;
  description: string;
  deliverable: string;
};

export const stagesEn: readonly StageText[] = [
  {
    number: "01",
    name: "Narrative",
    verb: "Extraction",
    buyerTitle: "One sentence that still holds in six months",
    description:
      "One meeting in which we look for your differentiation inside the stories you already tell.",
    deliverable: "A narrative document of one or two pages, with 3 to 5 ready wordings.",
  },
  {
    number: "02",
    name: "Value proposition",
    verb: "Highlighting",
    buyerTitle: "The words your clients already use",
    description:
      "One meeting to bring out your unique value from the narrative, with a market analysis and a pain dictionary built from what clients say. All the parts stay, and we choose where the light falls.",
    deliverable: "A sentence ready to send, and a list of what your clients say.",
  },
  {
    number: "03",
    name: "Product",
    verb: "Translation",
    buyerTitle: "A product with a price you can say out loud",
    description:
      "One meeting to translate the value proposition into a product with a price and the reasoning behind it. From your language to the language your client pays in.",
    deliverable: "A description of the product, with the price and why it is that price.",
  },
  {
    number: "04",
    name: "Outreach",
    verb: "Activation",
    buyerTitle: `${outreachCount} messages to people who can buy from you`,
    description:
      "One meeting for activation: a list of decision makers and draft messages. The work moves from planning to the field.",
    deliverable: `${outreachCount} written, logged outreach messages. We go through the first one together in the meeting, and you log the replies.`,
  },
];

export const exitCriteriaEn: Record<StageNumber, string> = {
  "01": "You say the sentence again, yourself and in your own words.",
  "02": "Your value proposition can be repeated in one sentence that needs no market education, and the offer includes a measure that converts into money or time.",
  "03": "The price is written down, with the reasoning beside it, so you can say it out loud without hesitating and explain what it rests on.",
  "04": "We go through the first outreach message together in the meeting, with the written preparation that lets it go out.",
};

export const inputsEn: Record<StageNumber, string> = {
  "01": "Five professional stories or high points you already have. No need to produce new material.",
  "02": "The narrative from stage 1, and real reactions from clients to what you have offered so far.",
  "03": "The value proposition and the pain dictionary from stage 2.",
  "04": "The product description with the price from stage 3.",
};

export const transformationsEn: Record<StageNumber, string> = {
  "01": "In five stories from your work we look for what keeps coming back, and the sentence comes out of that",
  "02": "The offer is written from what your clients say",
  "03": "We build a product and put a price on it",
  "04": `You send it to ${outreachCount} people you chose`,
};

export const stepperLabelsEn = {
  list: "The stages of the sequence",
  bring: "What you bring",
  deliverable: "What you leave with",
  next: "When we move on",
};

export const pageEn = {
  title: "The methodology, the COR-SYS protocol | Erez Tal-Shir",
  description:
    "How the sequence works: a screening stage, then four stages in a fixed order: extraction, highlighting, translation, activation. Why structure beats intuition, and what you hold at the end of each stage.",
  skip: "Skip to content",
  heroOverline: "The methodology",
  heroTitle: "Everything has to fit inside a structure",
  heroBody:
    "The parts are who you are, what you offer, the product and the way you reach clients. What I see is that when they don't connect, the posts and the proposals go off in all directions.",
  cta: "Book a fit call, 30 min",
  gateOverline: "Before we start",
  gateTitle: "Stage 0, a fit call",
  gateBody:
    "Thirty minutes. I ask two questions. Do you already have clients? And is there something you do differently, even if you haven't put it into words yet? If the answer to either one is no, I'll tell you in the call that this process isn't for you yet.",
  stagesOverline: "The sequence",
  stagesTitle: "Four stages, always in the same order",
  stagesScroll: "Scroll down and see how it builds.",
  stagesClick: "Click a stage to see its details.",
  whyTitle: "Why I work this way",
  principles: [
    {
      title: "I ask you to put it into words",
      body: "From my experience, the worst thing I can do is tell you what makes you unique, because afterwards it is hard to make that your own.",
    },
    {
      title: "The order matters",
      body: "To get to a price, I first want to make sure there is a clear offer, and the offer is built from your story.",
    },
    {
      title: "What you have in hand",
      body: "At the end of every stage there is a written document you can use the very next day.",
    },
  ],
  proofTitle: "Proof and client testimonials",
  guaranteeTitle: "The guarantee",
  closingTitle: "Not sure where to start?",
  closingBody: "In the fit call we decide together which stage to start from.",
} as const;

/** The guarantee, as GuaranteeBlock shows it in Hebrew. */
export const guaranteeEn = {
  label: "Refund commitment",
  clause: `By the end of the program you will have one sales unit, with a product, a duration and a fixed price, and ${outreachCount} active outreach messages actually sent with it to the target audience we defined. If both aren't in place by the end of meeting 4, I refund the payment in full.`,
  countsLabel: "What counts",
  counts: [
    "Sales unit: a product, a duration and a fixed price. The same unit goes to the next client without being rebuilt.",
    "Active outreach: actually sent to the target audience we defined, with the same unit and the same price.",
  ],
  countsNote: "Both are required by the end of meeting 4.",
  notGuaranteedLabel: "What isn't guaranteed",
  notGuaranteed: "A reply from the recipients, a meeting or a deal. Those depend on a third party.",
} as const;

export const evidenceTagEn: {
  label: Record<EvidenceLevel, string>;
  meaning: Record<EvidenceLevel, string>;
  source: string;
} = {
  label: { anchored: "Anchored", operator: "My own report", pending: "Not yet" },
  meaning: {
    anchored: "There is a ledger or CRM record",
    operator: "I haven't checked this against another source yet",
    pending: "Not measured",
  },
  source: "Source: ",
};

export const quantifiedEn = {
  overline: "The numbers",
  stats: [
    {
      value: "×3 to 10",
      label: "How much what they got was worth to them, compared with what they paid. I measured this with 4 clients who finished the sequence.",
      level: "operator" as EvidenceLevel,
    },
    {
      value: "₪5,500",
      label: "Income recorded with one client, between meeting 3 and meeting 4.",
      level: "operator" as EvidenceLevel,
    },
  ],
  note: "I counted these numbers myself from my own records, and no one outside has checked them yet.",
};

/** The client list in ProofStrip, with the English names and roles of the English home page. */
export const proofStripEn = {
  overline: "Worked with me",
  opensLinkedIn: "(opens LinkedIn)",
  clients: [
    { name: "Guy Cohen", credential: "AI consultant for freelancers, leads a community of 1,500+", linkedin: "https://www.linkedin.com/in/guycohen-ai/" },
    { name: "Noam Oren", credential: "Customer Success Manager at Movement Group", linkedin: "https://www.linkedin.com/in/noam-oren-836668395/" },
    { name: "Samuel Di Porto", linkedin: "https://www.linkedin.com/in/samuel-di-porto-83151a369/" },
    { name: "May Mor", linkedin: "https://www.linkedin.com/in/may-mor-06721820/" },
    { name: "Cherut Dror", credential: "CRM and AI consultant (Microsoft Dynamics 365)", linkedin: "https://www.linkedin.com/in/cherut-dror-315a34197/" },
    { name: "Shachar Pick", credential: "COO and Co-Founder at Pick.AI", linkedin: "https://www.linkedin.com/in/shachar-pick/" },
    { name: "Inna Kogan", credential: "Owner, Studio Bika", linkedin: "https://www.linkedin.com/in/inna-kogan-bika/" },
  ],
};

/** EvidenceSection in English: the claims, the pre-registration and the corrections log. */
export const evidenceEn = {
  head: "What has been checked, and what hasn't yet",
  title: "What I'm checking.",
  intro: "I can't tell you yet for certain that this works, so I wrote down here, in advance, what I'm checking.",
  claims: [
    {
      id: "structural",
      label: "What has been checked",
      statement: "I've taken people from very different fields through the same sequence, and the stages came back in the same order for them.",
      level: "operator" as EvidenceLevel,
      entitlement: "",
    },
    {
      id: "business",
      label: "What hasn't been checked yet",
      statement: "For how many clients it actually brings a result in the business. Too few people have been through the sequence, so I can't give a percentage here yet.",
      level: "pending" as EvidenceLevel,
      entitlement: "I'm checking that now, with the next 20 clients.",
    },
  ],
  rows: [
    { label: "When", value: "From publishing this commitment until 05/2027" },
    {
      label: "What is measured",
      items: [
        "A written reply that shows interest, yes or no",
        "A deal that closed, yes or no, and the amount",
        "A change in LinkedIn impressions",
      ],
    },
    { label: "Who", value: "The next 20 clients, with no exceptions" },
    { label: "Publishing", value: "I'll publish the results within 12 months, even if they aren't good" },
  ] as ReadonlyArray<{ label: string; value?: string; items?: readonly string[] }>,
  threshold: {
    label: "When I'll say it didn't work",
    value: "If fewer than 60% of clients get a written reply that shows interest, I'll change the method.",
  },
  stamp: "Checking",
  until: "until",
  correctionsTitle: "What I corrected along the way",
  corrections: [
    ["22 Jul 2026", "I published the first two numbers here."],
    ["30 Jul 2026", "I corrected the ₪5,500: the income was recorded between meeting 3 and meeting 4, not after the sequence. On the same day I published in advance what I'm checking, and when I'll say it didn't work."],
    ["31 Jul 2026", "I corrected the value ratio to 3 to 10 times, the range found in the records. I removed a promise about the fourth meeting, because in the transcripts I saw that it doesn't happen."],
    ["30 Sep 2026", "I moved the claim about the structure to “my own report”, until I check its source."],
  ] as ReadonlyArray<readonly [string, string]>,
};
