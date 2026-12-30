/**
 * The English home page's copy, for English speakers in Israel (Erez's
 * decision, 2026-10-01): the same offer, the same price in shekels, the same
 * calendar. Everything here translates the Hebrew page as it stood after v4
 * (PR #105); nothing is promised that the Hebrew page does not promise, with
 * one exception marked below (the meeting language), which Erez confirms
 * before this ships.
 *
 * Numbers and prices are read from the same sources as the Hebrew page, so a
 * price change reaches both. Client words are translated and say so on the
 * page; the originals stay in src/lib/clients.ts.
 *
 * House rules hold in English too: no "!" in Erez's own sentences, no em or en
 * dashes (src/lib/noDashes.test.ts scans this file), no hype words.
 */
import { outreachCount, program } from "@/data/sprint-stages";

export const PRICE = {
  label: program.priceLabel,
  installments: "in two payments of ₪2,000",
  /** Erez is an exempt dealer: the price is final (see program.finalLabel). */
  vat: "final price",
} as const;

export const hero = {
  overline: "Business mentoring for freelancers, 30 days",
  title: "You know the work, and the hard part is selling it",
  subtitle: `In four meetings over a month we build one product with a price, and you send it to ${outreachCount} decision makers from the audience we define together.`,
  cta: "Book a fit call",
  // The meeting language is the one line with no Hebrew original: an English
  // page has to say it. Confirmed by Erez before merge.
  ctaNote: "30 minutes. Pick a time on the calendar, in English or Hebrew, or",
  ctaNoteWhatsapp: "message me on WhatsApp",
  priceTerm: "The whole program",
  meetingsValue: "4 meetings",
  meetingsNote: "one a week",
  guaranteeLabel: "My commitment, in writing",
  guarantee: `If by the end of meeting 4 you don't have one product with a duration and a fixed price, and ${outreachCount} outreach messages actually sent with it to the target audience we defined, I refund the payment in full.`,
  guaranteeLink: "Full wording",
  quote:
    "For me it helped a lot to sharpen my value proposition, and I feel it in my conversion rates almost every day.",
  translated: "Translated from Hebrew",
  name: "Erez Tal-Shir",
  role: "Social worker and technologist, business consultant for freelancers",
  portraitAlt:
    "Portrait: a man in a dark coat and a white shirt, looking straight at the camera, against an olive green background.",
} as const;

export const why = {
  label: "Why you're here",
  title: "The cobbler's children have no shoes, and that goes for me too.",
  trigger:
    "It usually happens when you've left a job, gone on unpaid leave or the business isn't bringing in enough yet.",
  notes: [
    ["When someone new asks ", "what you sell", ", it's hard to tell them what they get out of it."],
    ["Every few weeks you open LinkedIn and change your headline. There are already ", "15 versions", " of “who I am”, and each one, a month later, is “not quite right”."],
    ["You wrote a number down before the call. When it was time to say it out loud, you hesitated, and ", "a lower number", " came out."],
    ["You gave half an hour of advice to a friend's cousin. When your product is your knowledge, ", "you gave it away", "."],
  ] as const,
} as const;

export const offer = {
  label: "What you leave with",
  title: "Four meetings, one a week.",
  intro: "At the end of every week you leave with a finished document, and the wording in it is yours. I'm careful not to put words in your mouth.",
  week: "Week",
  sampleNote: "Example, not a client",
  stages: [
    {
      name: "Narrative",
      title: "One sentence that still holds in six months",
      deliverable: "A narrative document of one or two pages, with 3 to 5 ready wordings.",
      benefit: "So you stop changing your headline every three weeks.",
      sample: "I help consultants turn 20 years of experience into one sentence they say without hesitating.",
      doc: "Narrative document",
    },
    {
      name: "Value proposition",
      title: "The words your clients already use",
      deliverable: "A sentence ready to send, and a list of what your clients say.",
      benefit: "The more you speak your client's language, the less effort it takes to explain what you do.",
      sample: "What a client says: “my wording is stuck”. What I hear: “the offer isn't sharp.”",
      doc: "Value proposition",
    },
    {
      name: "Product",
      title: "A product with a price you can say out loud",
      deliverable: "A description of the product, with the price and why it is that price.",
      example: { href: "/en/insights/price-quote-example/", label: "A full price quote example, as it is sent" },
      benefit: "So the client understands what they are buying before they ask what it costs.",
      sample: "A 4-meeting, 30-day track. An asset that still works a year from now.",
      doc: "Product description",
    },
    {
      name: "Outreach",
      title: `${outreachCount} messages to people who can buy from you`,
      deliverable: `${outreachCount} written, logged outreach messages. We go through the first one together in the meeting, and you log the replies.`,
      benefit: "So the documents leave your computer and reach the people you chose.",
      sample: "Subject: I saw what you wrote about the Q2 crunch. One question.",
      doc: `${outreachCount} logged outreach messages`,
    },
  ],
  proposal: "Proposal: the full program",
  lineItems: [
    "4 meetings of 60 minutes, over 30 days",
    "Support between meetings",
    "4 documents that stay with you",
    "Going through the first message together",
  ],
  included: "Included",
  total: "Total",
  spots: "I take up to 10 clients a month.",
  cta: "Book a fit call",
  ctaNote: "In the call we check whether there's a fit and where to start.",
  clauseLabel: "Guarantee clause",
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

export const day31 = {
  label: "After",
  title: "What happens after a month",
  /** One line per document: the sentence, the price, the messages. */
  lines: [
    "Someone asks what you do, and you have one sentence you can say without first explaining your whole philosophy.",
    "When they ask what it costs, you answer with the number written in your document.",
    `By then you've already sent ${outreachCount} messages to people you chose.`,
  ],
  caveat: "I can't promise it will happen; it also depends on who you approach.",
} as const;

export const proof = {
  label: "Testimonials",
  title: "What seven people who worked with me said.",
  translated: "Translated from Hebrew.",
  more: "Read the full testimonial",
  less: "Close",
  evidence: "What I've checked and what I haven't,",
  evidenceLink: "on the protocol page",
  opensLinkedIn: " (opens LinkedIn)",
} as const;

/** Keyed by the Hebrew attribution in src/lib/clients.ts, which holds the originals. */
export const testimonialsEn: Record<string, { name: string; quote: string; pullQuote?: string; outcome?: string }> = {
  "גיא כהן": {
    name: "Guy Cohen",
    quote: "Erez is a person who won't just tell you what the solution is, he'll guide you to think more deeply about who you are and what you've been through in this life, and he'll spot it very quickly. He'll get you to offer a value proposition that speaks both to you and to the audience you want to reach. For me it helped a lot to sharpen my value proposition, and I feel it in my conversion rates almost every day.",
    outcome: "AI consultant for freelancers, leads a community of 1,500+",
  },
  "נועם אורן": {
    name: "Noam Oren",
    quote: "Erez is simply a pro! Already in the first meeting he brought up insights I wouldn't have reached without him. Erez is sensitive, smart, sophisticated, and has broad, deep knowledge. You can feel how dedicated and committed he is, and that he truly sets out to lead the client to change and growth. I recommend him.",
    outcome: "Customer Success Manager at Movement Group",
  },
  "סמואל די פורטו": {
    name: "Samuel Di Porto",
    pullQuote: "I warmly recommend him to anyone who wants results and not just promises",
    quote: "I came to Erez after a long and especially exhausting period of searching, and he simply changed my perspective. Instead of “shooting in every direction” with hundreds of CVs, he helped me focus on what I'm really strong at and turn it into a working tool in the field. Erez goes into the smallest details, and his method is built on his very impressive practical and academic experience. He knew how to identify exactly where my strengths were and where I needed to improve, and gave me confidence in the way I present myself. He helped me “target” the jobs I was aiming for, and in particular the people I needed to connect with to reach them. But what really warmed my heart, beyond the professionalism: he is first of all a person who talks to you at eye level, a kind man who tries to help in every way he can, who supports reservists and moves us forward on our very complicated way back home, and who never looks at the clock when he talks to you. I warmly recommend him to anyone who wants results and not just promises, and above all to anyone who wants to talk to a human being and not to a wallet waiting for your money.",
  },
  "מאי מור": {
    name: "May Mor",
    quote: "I was working on two fronts at once, and it was hard for me to connect them and to explain clearly what I really offer. You helped me find the thread that connects everything I do, sharpen the strategy going forward, and above all understand how to describe the value I bring precisely. You pushed me to dare to price myself by what I truly believe I'm worth. And more than anything, you helped me strengthen my confidence in myself.",
  },
  "חרות דרור": {
    name: "Cherut Dror",
    pullQuote: "He knows how to take a whole world of abilities, ideas, and insights and distill it into one clear, focused, precise service that can be explained and communicated outward in simple words.",
    quote: "I went through a business mentoring process with Erez, aiming to sharpen the service I offer and reach more clients. The mentoring was meaningful for me, precise, and different from anything I had known until then. One of the most impressive things about working with Erez is his ability to listen deeply, to pick up what lies between the lines, and to reflect it back in a way that helps put order into insights, thoughts, and personal and professional experiences. Through conversations about past events, Erez helped me identify and distill the unique value I bring professionally to my clients: what sets me apart from others who offer a similar service. He knows how to take a whole world of abilities, ideas, and insights and distill it into one clear, focused, precise service that can be explained and communicated outward in simple words. He helps you focus on what really makes you unique, instead of spreading yourself across countless services and abilities. Another thing that mattered to me especially is that Erez didn't try to produce a marketing message for me that sounds good on paper. He made sure the message was truly mine, in my own words, one I can stand behind and feel whole with. Beyond the professionalism, communicating and working with him is very pleasant. He is attentive and flexible, he adapts the process to the person in front of him, and the mentoring is run with full transparency. I warmly recommend Erez's mentoring, especially to anyone who feels they have a lot of expertise to offer but can't manage to turn it into sales.",
    outcome: "CRM and AI consultant (Microsoft Dynamics 365)",
  },
  "שחר פיק": {
    name: "Shachar Pick",
    pullQuote: "What impressed us most was his ability to identify the stories and strengths we already had, and to help us bring them out in a clear and practical way, without trying to dress us in messages that don't fit us.",
    quote: "We worked with Erez on sharpening our differentiation and marketing, and from the very first moment it was clear he doesn't work by a fixed template. He knew how to understand who was sitting across from him, read the dynamic between us, and adapt the way he works and communicates so it would be right for us. More than once he changed his original plan mid-process, just so the work would be more precise for us and not the other way around. What impressed us most was his ability to identify the stories and strengths we already had, and to help us bring them out in a clear and practical way, without trying to dress us in messages that don't fit us. Beyond the professionalism, we felt there was a person in front of us who really listens, is flexible when needed, and is committed to making the process fit the client rather than making the client fit the process. We warmly recommend him to anyone looking to sharpen their business message in an authentic and precise way.",
    outcome: "COO and Co-Founder at Pick.AI",
  },
  "אינה קוגן": {
    name: "Inna Kogan",
    pullQuote: "I warmly recommend him to anyone looking for business advice built on listening, precision, and a broad view.",
    quote: "I had an excellent conversation with Erez about various business issues. It was a focused, broad, and precise conversation, in which he knew how to ask the right questions, truly listen, and respond in a sharp and pleasant way. What stood out to me was his ability to look at issues from several angles, connect different fields of knowledge, and distill what matters within the complexity. Erez brings orderly business thinking, genuine curiosity, and a very pleasant way of communicating. I warmly recommend him to anyone looking for business advice built on listening, precision, and a broad view.",
    outcome: "Owner, Studio Bika",
  },
};

export const fit = {
  label: "Fit",
  title: "Who it fits",
  forTitle: "It fits you if",
  for: [
    "You're early on as a freelancer, and you badly need to work out what you actually sell.",
    "You already have happy clients, but it's hard to explain to someone who hasn't worked with you why they should pick you.",
    "You combine two worlds, and can't explain the combination in one sentence.",
    "You're ready for a meeting a week and a short task between meetings, for a month.",
  ],
  notForTitle: "It fits you less if",
  notFor: [
    "You mainly serve corporations, not freelancers.",
    "You already have 30+ active clients and want to filter.",
    "You're used to working by feel, and working by structure will annoy you.",
    "You mainly want someone to hold your hand, and that's less my thing.",
  ],
  whoLabel: "Who you'll be talking to",
  whoTitle: "I do this because I've been exactly there.",
  whoBody: "I had knowledge and experience from many fields, and I didn't understand how to turn all of it into one thing someone would pay for. I spent a long time trying to figure it out, and that's where the process I use today came from.",
  whoLink: "More about me",
} as const;

export const faqEn = {
  label: "Questions",
  title: "What people ask before booking.",
  surfaced: [
    {
      q: "Can't I just use GPT?",
      a: "You've tried “help me sharpen how I describe myself”, and a month later it's “not quite right” again. I work with GPT too, and it agrees with almost anything you write to it.",
    },
    {
      q: "What's the difference between you and a business consultant or a business coach?",
      a: "Maybe you've already worked with someone who “knew the field less and was more general”. With me the order is fixed. First we find what is special about you, then we build a product with a price from it, and then we go out with the outreach. At the end of each stage you keep a document.",
    },
  ],
  rest: [
    {
      q: "Are the meetings in English?",
      a: "Yes, in English or in Hebrew, whichever you're more at home in. The documents are written in the language your clients buy in.",
    },
    {
      q: "Where do I start if I'm not sure which stage I'm at?",
      a: "That's exactly what the first call does. Stage 1 (narrative) is where the differentiation that hasn't been put into words yet sits. If you already have a clear narrative, we skip ahead and start from the value proposition. You don't have to decide alone.",
    },
    {
      q: "I already have a narrative. Can I start from stage 2?",
      a: "Yes. In the call we check that your existing narrative meets the conditions, and if it does, we start from stage 2.",
    },
    {
      q: "What if stage 1 doesn't give me what I expected?",
      a: "If the narrative isn't clear or accurate, we don't continue, and I refund the payment in full. I don't sell a sequence that starts with a failure.",
    },
    {
      q: "Is thirty days realistic while I keep working?",
      a: "Four meetings in four weeks. Between meetings there are short tasks. If a week is too full, we move the meeting to the next week. The schedule is flexible; only the order matters.",
    },
    {
      q: "What does stage 4 include in practice?",
      a: "Mapping five specific decision makers in your market, a separate message for each of them, and we go through the first one together in the meeting. You log the replies, to see what keeps coming back.",
    },
    {
      q: "How much does the program cost?",
      a: `${program.priceLabel} for the whole program, in two payments of ₪2,000. The price is final. Four meetings and support between them. The stages aren't sold separately.`,
    },
  ],
} as const;

export const book = {
  label: "Next step",
  title: "A fit call. 30 minutes.",
  stepsTitle: "What happens in the thirty minutes",
  stop: "Stop",
  steps: [
    "We start with what's stuck, and what you've already tried.",
    "We look for something specific you once did and are proud of.",
    "I say out loud what I hear, and we correct it together.",
    "We check whether it fits, and where to start.",
  ] as const,
  questionLabel: "One question to bring to the call",
  question: "If someone else offers exactly the same service, why would they choose you?",
  whatsappLead: "Rather write?",
  loading: "The calendar is loading.",
  openCalendar: "Open the calendar in a new window",
  sticky: "Book a fit call, 30 min",
} as const;

export const meta = {
  // 31.12: was 89 characters, and a search result cut it before the name.
  title: "Business mentoring for freelancers in 30 days | Erez Tal-Shir",
  description: `For freelancers who know their craft and don't know how to sell it. 30 days, 4 meetings, and at the end: a clear message, a price you can say out loud, and ${outreachCount} messages to real people.`,
} as const;
