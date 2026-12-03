import { describe, it, expect } from "vitest";
import { offer, testimonialsEn } from "@/data/en/landing";
import {
  exitCriteriaEn,
  guaranteeEn,
  inputsEn,
  pageEn,
  proofStripEn,
  stagesEn,
  transformationsEn,
  evidenceEn,
  quantifiedEn,
} from "@/data/en/protocol";
import { stages } from "@/data/sprint-stages";
import { approvedClients } from "@/lib/clients";

/**
 * /en/protocol (3.12) repeats three things the English home page already says,
 * because importing them from there would add a shared chunk to the initial
 * payload's import map. These tests are what keeps the two pages saying the
 * same thing.
 */
describe("/en/protocol says what the English home page says", () => {
  it("the guarantee, word for word", () => {
    expect(guaranteeEn.clause).toBe(offer.clause);
    expect(guaranteeEn.counts).toEqual(offer.counts);
    expect(guaranteeEn.countsLabel).toBe(offer.countsLabel);
    expect(guaranteeEn.countsNote).toBe(offer.countsNote);
    expect(guaranteeEn.notGuaranteedLabel).toBe(offer.notGuaranteedLabel);
    expect(guaranteeEn.notGuaranteed).toBe(offer.notGuaranteed);
  });

  it("the four stages: same numbers as Hebrew, same names, titles and documents as the home page", () => {
    expect(stagesEn.map((s) => s.number)).toEqual(stages.map((s) => s.number));
    stagesEn.forEach((s, i) => {
      expect(s.name).toBe(offer.stages[i].name);
      expect(s.buyerTitle).toBe(offer.stages[i].title);
      expect(s.deliverable).toBe(offer.stages[i].deliverable);
    });
    for (const map of [exitCriteriaEn, inputsEn, transformationsEn]) {
      expect(Object.keys(map).sort()).toEqual(stages.map((s) => s.number));
    }
  });

  it("the clients: the same people in the same order, with the home page's English names and roles", () => {
    expect(proofStripEn.clients.map((c) => c.linkedin)).toEqual(approvedClients.map((c) => c.linkedin));
    proofStripEn.clients.forEach((c, i) => {
      const en = testimonialsEn[approvedClients[i].name];
      expect(en, approvedClients[i].linkedin).toBeDefined();
      expect(c.name).toBe(en.name);
      expect(c.credential).toBe(en.outcome);
    });
  });
});

describe("/en/protocol has no word on payment before a conversation (2.12)", () => {
  const strings: string[] = [];
  const walk = (v: unknown) => {
    if (typeof v === "string") strings.push(v);
    else if (v && typeof v === "object") Object.values(v).forEach(walk);
  };
  [pageEn, stagesEn, exitCriteriaEn, inputsEn, transformationsEn, evidenceEn, quantifiedEn, proofStripEn].forEach(walk);

  it("collects the page's text", () => {
    expect(strings.length).toBeGreaterThan(40);
  });

  it.each(["free", "no cost", "no charge", "complimentary", "discount"])("no “%s”", (word) => {
    const hits = strings.filter((s) => new RegExp(`\\b${word}\\b`, "i").test(s));
    expect(hits).toEqual([]);
  });
});
