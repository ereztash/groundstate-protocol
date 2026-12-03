import { describe, it, expect } from "vitest";
import {
  findGeneralWords,
  splitByGeneralWords,
  uniqueGeneralWords,
} from "./generalWordsEn";
import { DRAFT_WORDS } from "@/data/en/bidul";

describe("general words in English", () => {
  it("catches the words a competitor would also write", () => {
    expect(uniqueGeneralWords("I offer a professional, reliable and innovative service")).toEqual([
      "professional",
      "reliable",
      "innovative",
    ]);
    expect(
      uniqueGeneralWords("Passionate, dedicated, results-driven, with tailored solutions")
    ).toEqual(["Passionate", "dedicated", "results-driven", "tailored", "solutions"]);
  });

  it("returns the word as written, case and all", () => {
    expect(uniqueGeneralWords("Unique. Holistic. Client-focused.")).toEqual([
      "Unique",
      "Holistic",
      "Client-focused",
    ]);
  });

  it("takes a phrase as one catch, the longest that fits", () => {
    expect(uniqueGeneralWords("personal attention and added value for every client")).toEqual([
      "personal attention",
      "added value",
    ]);
    expect(uniqueGeneralWords("twenty years of experience, high quality work")).toEqual([
      "years of experience",
      "high quality",
    ]);
    expect(uniqueGeneralWords("I always go the extra mile, end to end")).toEqual([
      "go the extra mile",
      "end to end",
    ]);
    expect(uniqueGeneralWords("a proven track record")).toEqual(["proven track record"]);
  });

  it("does not catch a past-tense verb that tells what was done", () => {
    expect(uniqueGeneralWords("I tailored the offer to her budget")).toEqual([]);
    expect(uniqueGeneralWords("She experienced a delay, and we customized it for her")).toEqual([]);
    expect(uniqueGeneralWords("They had experienced this before")).toEqual([]);
    expect(uniqueGeneralWords("I dedicated two evenings to the contract")).toEqual([]);
  });

  it("still catches those words when they describe someone", () => {
    expect(uniqueGeneralWords("I am experienced and dedicated")).toEqual([
      "experienced",
      "dedicated",
    ]);
    expect(uniqueGeneralWords("an experienced coach with customized plans")).toEqual([
      "experienced",
      "customized",
    ]);
  });

  it("does not catch a job title, a field, or the comparison the page asks for", () => {
    expect(uniqueGeneralWords("I am a personal trainer")).toEqual([]);
    expect(uniqueGeneralWords("I work in quality assurance")).toEqual([]);
    expect(uniqueGeneralWords("She was a creative director")).toEqual([]);
    expect(
      uniqueGeneralWords("Another professional would have fixed it, other professionals too")
    ).toEqual([]);
    expect(uniqueGeneralWords("the quality of the contract")).toEqual([]);
  });

  it("finds nothing in a concrete sentence", () => {
    expect(
      uniqueGeneralWords("I built a form for a law office that closes a case in three days")
    ).toEqual([]);
  });

  it("reports ranges that cut the text back together", () => {
    const text = "Professional  guidance and personal\ttouch, no shortcuts.";
    const parts = splitByGeneralWords(text);
    expect(parts.map((p) => p.text).join("")).toBe(text);
    expect(parts.filter((p) => p.general).map((p) => p.text)).toEqual([
      "Professional",
      "personal\ttouch",
    ]);
    for (const { word, start, end } of findGeneralWords(text)) {
      expect(text.slice(start, end).replace(/\s+/g, " ")).toBe(word);
    }
  });

  it("does not join a phrase across punctuation", () => {
    expect(uniqueGeneralWords("It was personal. Attention came later.")).toEqual([]);
  });

  it("keeps a repeated word once, in order of first appearance", () => {
    expect(uniqueGeneralWords("Professional, unique, and again professional")).toEqual([
      "Professional",
      "unique",
    ]);
  });

  it("catches each word on the hero's draft whole", () => {
    for (const word of DRAFT_WORDS) {
      expect(uniqueGeneralWords(word)).toEqual([word]);
    }
  });
});
