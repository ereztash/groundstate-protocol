import { describe, it, expect } from "vitest";
import * as landing from "@/data/en/landing";

/**
 * 3.12: the English home page still said "30 minutes, free" twice after the
 * rule of 2.12 (no word on payment before a conversation), and promised
 * outreach to "people you know personally" after the Hebrew hero had changed,
 * on 30.11, to the audience the signed guarantee names. /en/protocol has the
 * same check in protocolEn.test.ts.
 */
const strings: string[] = [];
const walk = (v: unknown) => {
  if (typeof v === "string") strings.push(v);
  else if (v && typeof v === "object") Object.values(v).forEach(walk);
};
walk(landing);

describe("the English home page", () => {
  it("collects the page's text", () => {
    expect(strings.length).toBeGreaterThan(80);
  });

  it.each(["free", "no cost", "no charge", "complimentary", "discount"])("has no “%s”", (word) => {
    const hits = strings.filter((s) => new RegExp(`\\b${word}\\b`, "i").test(s));
    expect(hits).toEqual([]);
  });

  it("names the audience the guarantee names, not people the reader knows personally", () => {
    expect(landing.hero.subtitle).toMatch(/decision makers from the audience we define together/);
    expect(strings.filter((s) => /know personally/i.test(s))).toEqual([]);
  });
});
