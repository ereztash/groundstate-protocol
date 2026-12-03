import { describe, it, expect } from "vitest";
import { testimonialsEn } from "@/data/en/landing";
import { routeExamplesEn, sessionMomentsEn, worksheetVoicesEn } from "@/data/en/bidul";
import {
  approvedClients,
  routeExamples,
  sessionMoments,
  worksheetVoices,
  type SessionTurn,
} from "./clients";
import {
  WHATSAPP_OPENER_SHEET,
  WHATSAPP_OPENER_SHEET_EN,
  whatsappSheetUrl,
} from "./contact";

/**
 * The client words on /en/bidul (3.12), held to the same rules as their
 * Hebrew originals on /bidul (clients.test.ts).
 *
 * The voices carry a name, a credential and a LinkedIn link, so each must be
 * an unbroken run of the English translation already on the English home
 * page, under the same person. The session lines carry no name at all, so the
 * test checks that the translation added none: no name, link, date or field.
 */
describe("/en/bidul voices", () => {
  it("has the same three voices as /bidul", () => {
    expect(Object.keys(worksheetVoicesEn).sort()).toEqual(Object.keys(worksheetVoices).sort());
  });

  for (const [key, voice] of Object.entries(worksheetVoicesEn)) {
    it(`${key} is an unbroken run of ${voice.attribution}'s English recommendation`, () => {
      const he = worksheetVoices[key as keyof typeof worksheetVoices];
      const source = testimonialsEn[he.attribution];
      expect(source, `no English testimonial for the person behind ${key}`).toBeDefined();
      expect(
        source.quote.includes(voice.text),
        `${key} is not a literal substring of the English quote.\n\ntext: ${voice.text}`
      ).toBe(true);
      expect(voice.attribution).toBe(source.name);
      expect(voice.credential).toBe(source.outcome);
      expect(voice.linkedin).toBe(he.linkedin);
    });
  }
});

describe("/en/bidul session lines name nobody", () => {
  const names = [
    ...approvedClients.map((c) => c.name.split(" ")[0]),
    ...Object.values(testimonialsEn).map((t) => t.name.split(" ")[0]),
  ];

  const checkTurn = (turn: SessionTurn, banned: string[]) => {
    const extra = Object.keys(turn).filter((k) => !["who", "text", "later"].includes(k));
    expect(extra).toEqual([]);
    expect(turn.text).not.toMatch(/https?:|\d/);
    for (const name of banned) {
      expect(turn.text.includes(name), `"${name}" appears in a translated session line`).toBe(false);
    }
  };

  it("has the same moments as /bidul, with the same speakers and gaps", () => {
    const shape = (m: SessionTurn[][]) => m.map((turns) => turns.map((t) => `${t.who}${t.later ? "+" : ""}`));
    expect(shape(sessionMomentsEn)).toEqual(shape(sessionMoments));
  });

  sessionMomentsEn.forEach((turns, i) => {
    it(`moment ${i + 1} has a client's line and one of Erez's, and names nobody`, () => {
      const who = turns.map((t) => t.who);
      expect(who).toContain("client");
      expect(who).toContain("erez");
      for (const turn of turns) checkTurn(turn, names);
    });
  });

  (["one", "five"] as const).forEach((route) => {
    it(`the ${route} example is a client's own lines, naming nobody, Erez included`, () => {
      const turns = routeExamplesEn[route];
      expect(turns.length).toBe(routeExamples[route].length);
      for (const turn of turns) {
        expect(turn.who).toBe("client");
        checkTurn(turn, [...names, "Erez"]);
      }
    });
  });
});

describe("the English sheet message", () => {
  const lines = [{ label: "One client and one thing", text: "She said I read the contract before she did." }];

  it("opens with the English first line", () => {
    const text = decodeURIComponent(whatsappSheetUrl("My sentence.", lines, "en").split("?text=")[1]);
    expect(text.startsWith(`${WHATSAPP_OPENER_SHEET_EN}\n\n`)).toBe(true);
    expect(text).toContain("My sentence.");
    expect(text).toContain("1. One client and one thing");
  });

  it("leaves the Hebrew first line as it was, by default", () => {
    const text = decodeURIComponent(whatsappSheetUrl("משפט.", lines).split("?text=")[1]);
    expect(text.startsWith(`${WHATSAPP_OPENER_SHEET}\n\n`)).toBe(true);
    expect(WHATSAPP_OPENER_SHEET).toBe("היי ארז, הגעתי מהאתר. מילאתי את דף חמש השאלות.");
  });

  it("starts with the marker every English chat from the site starts with", () => {
    expect(WHATSAPP_OPENER_SHEET_EN.startsWith("Hi Erez, I found your site.")).toBe(true);
  });
});
