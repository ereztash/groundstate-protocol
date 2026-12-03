/**
 * General words in English, for /en/bidul, the English five-questions sheet.
 * The same idea as src/lib/generalWords.ts, with the same exports, so the page
 * reads the same way in both languages.
 *
 * A general word is one that someone else in the same field would write about
 * themselves unchanged. The page's second question quotes one back and asks
 * what it means in a single example.
 *
 * This is a fixed list, and the page says so. It does not understand the text.
 * English has no prefix letters, so the false catches here come from words
 * that mean something else in a concrete sentence. Three things keep them out:
 *
 * - A word that is also a past-tense verb ("experienced", "tailored") is not
 *   caught after a subject or a helping verb, or before an object, so "I
 *   tailored the offer to her budget" is left alone.
 * - A few words are not caught beside a word that turns them into a job or a
 *   comparison: "personal trainer", "quality assurance", "another
 *   professional", which is what the fourth question asks about.
 * - "personal" alone is not on the list at all, only in phrases like
 *   "personal attention", since it is also part of job titles.
 *
 * No regex lookbehind: older Safari on iPhone throws on it at parse time, and
 * that would take the whole page down.
 */

const WORDS = new RegExp(
  "^(" +
    [
      "professional",
      "professionalism",
      "unique(ly|ness)?",
      "quality",
      "high-quality",
      "top-quality",
      "personali[sz]ed",
      "reliab(le|ility)",
      "trustworthy",
      "dependable",
      "trusted",
      "dedicated",
      "dedication",
      "committed",
      "commitment",
      "thorough(ness)?",
      "meticulous",
      "detail-oriented",
      "experienced",
      "expert(s|ise)?",
      "passionate",
      "passion",
      "caring",
      "solutions",
      "holistic(ally)?",
      "innovative",
      "innovation",
      "creative",
      "creativity",
      "precise",
      "tailored",
      "tailor-made",
      "customi[sz]ed",
      "bespoke",
      "comprehensive",
      "genuine",
      "authentic(ity)?",
      "results-(driven|oriented)",
      "result-(driven|oriented)",
      "flexib(le|ility)",
      "attentive",
      "responsive",
      "patience",
      "empath(etic|ic)",
      "excellent",
      "excellence",
      "outstanding",
      "exceptional",
      "efficient",
      "seamless(ly)?",
      "proven",
      "cutting-edge",
      "state-of-the-art",
      "world-class",
      "best-in-class",
      "top-notch",
      "hands-on",
      "one-stop",
      "end-to-end",
      "value-added",
      "(client|customer|people)-(focused|centered|centred|centric|oriented)",
    ].join("|") +
    ")$"
);

/**
 * Multi-word phrases, matched on whole words with only spaces between them.
 * The longest phrase that fits wins, and a phrase wins over a single word, so
 * "personal attention" is one catch, not half.
 */
const PHRASES: RegExp[][] = [
  [/^personal$/, /^(attention|touch|service|approach|care)$/],
  [/^human$/, /^touch$/],
  [/^high$/, /^quality$/],
  [/^top$/, /^(quality|notch)$/],
  [/^years?$/, /^of$/, /^experience$/],
  [/^(extensive|vast|rich|broad|wide|deep|proven)$/, /^experience$/],
  [/^attention$/, /^to$/, /^details?$/],
  [/^detail$/, /^oriented$/],
  [/^added$/, /^value$/],
  [/^value$/, /^added$/],
  [
    /^(add|adds|adding|bring|brings|bringing|deliver|delivers|delivering|provide|provides|providing|create|creates|creating|give|gives|giving)$/,
    /^value$/,
  ],
  [/^(go|goes|going|went)$/, /^the$/, /^extra$/, /^mile$/],
  [/^above$/, /^and$/, /^beyond$/],
  [/^outside$/, /^the$/, /^box$/],
  [/^down$/, /^to$/, /^earth$/],
  [/^from$/, /^the$/, /^heart$/],
  [/^love$/, /^what$/, /^(i|we)$/, /^do$/],
  [/^(good|great|excellent|outstanding|exceptional|personal|quality)$/, /^service$/],
  [/^(real|proven|great|measurable|tangible|lasting)$/, /^results$/],
  [/^(proven|strong|solid)$/, /^track$/, /^record$/],
  [/^track$/, /^record$/],
  [/^(results?)$/, /^(driven|oriented)$/],
  [/^(client|customer|people)$/, /^(focused|centered|centred|centric|oriented)$/],
  [/^(tailor|custom)$/, /^made$/],
  [/^cutting$/, /^edge$/],
  [/^state$/, /^of$/, /^the$/, /^art$/],
  [/^(world|best)$/, /^class$/],
  [/^one$/, /^stop$/, /^shop$/],
  [/^end$/, /^to$/, /^end$/],
].sort((a, b) => b.length - a.length);

/**
 * Words that are also a past-tense verb. As a verb they tell what was done,
 * which is what the page asks for, so they are not caught after a subject or a
 * helping verb, or before an object.
 */
const VERBS = new Set([
  "experienced",
  "dedicated",
  "committed",
  "tailored",
  "customized",
  "customised",
  "personalized",
  "personalised",
]);
const VERB_BEFORE = new Set([
  "i", "we", "you", "they", "she", "he", "it", "who", "that",
  "had", "have", "has", "never", "already", "just", "ever", "once",
  "client", "clients", "customer", "customers", "people", "someone", "everyone",
]);
const VERB_AFTER = new Set([
  "a", "an", "the", "this", "that", "these", "those", "it", "them", "him", "her",
  "me", "us", "my", "our", "their", "his", "its", "your", "what", "how",
  "something", "anything", "nothing", "some", "firsthand", "first",
]);

/** A word that the word before it turns into a comparison, not a claim. */
const NOT_AFTER: Record<string, Set<string>> = {
  professional: new Set(["another", "other"]),
  expert: new Set(["another", "other"]),
  experts: new Set(["other"]),
};

/** A word that the word after it turns into a job or a field, not a claim. */
const NOT_BEFORE: Record<string, Set<string>> = {
  quality: new Set(["assurance", "control", "engineer", "engineering", "manager", "of"]),
  expert: new Set(["witness"]),
  creative: new Set(["director", "directors", "writer", "writing", "agency", "industry", "industries"]),
  caring: new Set(["for"]),
  solutions: new Set(["architect", "architects", "engineer", "engineers"]),
};

export type GeneralWord = {
  /** The word or phrase as the person wrote it, spaces between words made single. */
  word: string;
  /** Character range in the source text. */
  start: number;
  end: number;
};

type Token = { raw: string; low: string; start: number; end: number };

function tokens(text: string): Token[] {
  const out: Token[] = [];
  const re = /[A-Za-z]+(?:['’-][A-Za-z]+)*/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    out.push({
      raw: m[0],
      low: m[0].toLowerCase().replace(/’/g, "'"),
      start: m.index,
      end: m.index + m[0].length,
    });
  }
  return out;
}

/** Whether only spaces stand between two tokens. */
function joined(text: string, a: Token | undefined, b: Token | undefined): boolean {
  return !!a && !!b && text.slice(a.end, b.start).trim() === "";
}

/** Whether the single word at toks[i] is a general word in its place. */
function caughtAlone(text: string, toks: Token[], i: number): boolean {
  const t = toks[i];
  if (!WORDS.test(t.low)) return false;
  const prev = joined(text, toks[i - 1], t) ? toks[i - 1].low : "";
  const next = joined(text, t, toks[i + 1]) ? toks[i + 1].low : "";
  if (VERBS.has(t.low) && (VERB_BEFORE.has(prev) || VERB_AFTER.has(next))) return false;
  if (NOT_AFTER[t.low]?.has(prev)) return false;
  if (NOT_BEFORE[t.low]?.has(next)) return false;
  return true;
}

/** Every general word in the text, in order, with its place in it. */
export function findGeneralWords(text: string): GeneralWord[] {
  const toks = tokens(text);
  const found: GeneralWord[] = [];

  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];

    // A phrase wins over a single word, and a longer phrase over a shorter one.
    const phrase = PHRASES.find(
      (parts) =>
        i + parts.length <= toks.length &&
        parts.every(
          (re, k) => re.test(toks[i + k].low) && (k === 0 || joined(text, toks[i + k - 1], toks[i + k]))
        )
    );
    if (phrase) {
      const last = toks[i + phrase.length - 1];
      found.push({
        word: text.slice(t.start, last.end).replace(/\s+/g, " "),
        start: t.start,
        end: last.end,
      });
      i += phrase.length - 1;
      continue;
    }

    if (caughtAlone(text, toks, i)) {
      found.push({ word: t.raw, start: t.start, end: t.end });
    }
  }
  return found;
}

/**
 * The distinct general words in the text, in the order they appear. Case does
 * not make a word new; the first way it was written is the one kept.
 */
export function uniqueGeneralWords(text: string): string[] {
  const seen = new Map<string, string>();
  for (const { word } of findGeneralWords(text)) {
    const key = word.toLowerCase();
    if (!seen.has(key)) seen.set(key, word);
  }
  return [...seen.values()];
}

export type TextPart = { text: string; general: boolean };

/** The text cut into plain and general runs, for marking it on the sheet. */
export function splitByGeneralWords(text: string): TextPart[] {
  const parts: TextPart[] = [];
  let at = 0;
  for (const { start, end } of findGeneralWords(text)) {
    if (start > at) parts.push({ text: text.slice(at, start), general: false });
    parts.push({ text: text.slice(start, end), general: true });
    at = end;
  }
  if (at < text.length) parts.push({ text: text.slice(at), general: false });
  return parts;
}
