import { describe, it, expect } from "vitest";
import { insights } from "@/lib/insightsHe";
import { SECTION_ORDER, nextInLibrary } from "@/lib/insights";
import { insightsEn } from "@/lib/insightsEn";
import { insightSections } from "@/data/insightSections";
import { insightSectionsEn } from "@/data/insightSectionsEn";

/**
 * /insights by the reader's question (28.11). The sections and their order are
 * the decision; each article says in its own frontmatter where it sits.
 */

/** Live at their addresses, out of the list on purpose (28.11) and out of the sitemap (31.12). */
const LEFT_OUT = ["one-source-of-meaning", "anatomy-of-a-mistake", "why-prompt-engineering-fails"];

const inSection = (id: string) =>
  insights
    .filter((a) => a.section === id)
    .sort((a, b) => (a.order ?? 99) - (b.order ?? 99))
    .map((a) => a.slug);

describe("/insights sections", () => {
  it("are the four questions, in this order, then the full examples", () => {
    // 8.12: "howto" holds the documents themselves, after the sprint's four stages.
    expect(insightSections.map((s) => s.id)).toEqual(["bidul", "offer", "pricing", "outreach", "howto"]);
  });

  it("keep the order the article pages go by in step with both pages (31.12)", () => {
    expect(insightSections.map((s) => s.id)).toEqual([...SECTION_ORDER]);
    expect(insightSectionsEn.map((s) => s.id)).toEqual([...SECTION_ORDER]);
  });

  it("list the twelve articles, each once, in the order chosen", () => {
    expect(inSection("bidul")).toEqual([
      "what-is-business-differentiation",
      "why-you-cannot-diagnose-yourself",
      "impostor-syndrome-for-freelancers",
    ]);
    // The case page of 29.11 shows the offer question on one real client.
    // 1.12: the page for freelancers who build AI and automation, whose title is the phrase they type.
    expect(inSection("offer")).toEqual([
      "unique-value-proposition",
      "from-best-client-to-one-offer",
      "business-consulting-for-ai-automation-builders",
    ]);
    expect(inSection("pricing")).toEqual([
      "how-to-price-a-service",
      "how-to-raise-prices-for-regular-clients",
      "why-you-charge-less-than-your-value",
    ]);
    expect(inSection("outreach")).toEqual(["how-to-get-clients-after-going-freelance"]);
    // 8.12: the first full example, titled with the phrase people search for.
    // 9.12: the second, for the people who search "פתיחת עסק עצמאי".
    expect(inSection("howto")).toEqual(["price-quote-example", "starting-a-freelance-business"]);
  });

  it("name only sections that exist, with no two articles in one place", () => {
    const ids = new Set(insightSections.map((s) => s.id));
    for (const a of insights.filter((i) => i.section)) {
      expect(ids.has(a.section!), `${a.slug}: section "${a.section}"`).toBe(true);
      expect(Number.isFinite(a.order), `${a.slug}: order`).toBe(true);
    }
    for (const s of insightSections) {
      const orders = insights.filter((a) => a.section === s.id).map((a) => a.order);
      expect(new Set(orders).size).toBe(orders.length);
    }
  });

  it("leave out only the three chosen, so a new article cannot drop out of the list unseen", () => {
    const unlisted = insights.filter((a) => !a.section).map((a) => a.slug).sort();
    expect(unlisted).toEqual([...LEFT_OUT].sort());
  });

  it("send their way-on links inside the site, to targets that exist", () => {
    // Every Hebrew section has its way on; only English ones may wait for a page.
    for (const s of insightSections) {
      expect(s.more?.to.startsWith("/")).toBe(true);
    }
    // offer, pricing, outreach, and (8.12) the full examples.
    expect(insightSections.filter((s) => s.more?.to === "/protocol/#stages-title")).toHaveLength(4);
    expect(insightSections[0].more?.to).toBe("/bidul/");
  });
});

describe("the clients article opens on the reader's case", () => {
  const a = insights.find((i) => i.slug === "how-to-get-clients-after-going-freelance")!;
  const html = a.html;

  it("asks first, then gives three cases a step each", () => {
    const first = html.match(/^<p>([\s\S]*?)<\/p>/)?.[1];
    expect(first).toBe("חשבו על הפעם האחרונה שניסיתם להגיע ללקוח שמתאים לכם. מה קרה בפועל?");
    for (const said of [
      "עוד לא הגעתי לשיחה עם מישהו מתאים.",
      "מגיעות אליי פניות, אבל הן לא מהסוג שאני רוצה.",
      "ברור לי למי לפנות, אבל קשה לי להסביר מה ההצעה שלי.",
    ]) {
      expect(html).toContain(said);
    }
  });

  it("links the third case to an anchor the page has", () => {
    expect(html).toContain('href="#from-three-people"');
    expect(html).toContain('id="from-three-people"');
  });

  it("no longer assumes, in its description, that every reader is stuck on the wording", () => {
    expect(a.description).toContain("פניות שלא מתאימות");
    expect(a.description).toContain("לשיחה עם לקוח מתאים");
  });
});

/**
 * /en/insights (3.12): the same four questions, and every Hebrew article in
 * the same section and place, but the client's case, whose consent covers the
 * Hebrew page only.
 */
const HEBREW_ONLY = ["from-best-client-to-one-offer"];

describe("/en/insights sections", () => {
  it("are the Hebrew sections, in the same order", () => {
    expect(insightSectionsEn.map((s) => s.id)).toEqual(insightSections.map((s) => s.id));
  });

  it("hold the Hebrew articles in the same places, but the Hebrew-only case", () => {
    const place = (list: typeof insights) =>
      list
        .filter((a) => a.section && !HEBREW_ONLY.includes(a.slug))
        .map((a) => `${a.section}:${a.order}:${a.slug}`)
        .sort();
    expect(place(insightsEn)).toEqual(place(insights));
    for (const slug of HEBREW_ONLY) expect(insightsEn.some((a) => a.slug === slug)).toBe(false);
  });

  it("leave out the same three essays as the Hebrew library", () => {
    const unlisted = insightsEn.filter((a) => !a.section).map((a) => a.slug).sort();
    expect(unlisted).toEqual([...LEFT_OUT].sort());
    for (const slug of LEFT_OUT) expect(insightsEn.find((a) => a.slug === slug)?.listed).toBe(false);
  });

  it("link on only to English pages", () => {
    for (const s of insightSectionsEn) if (s.more) expect(s.more.to.startsWith("/en/")).toBe(true);
  });
});

/**
 * The two articles at the foot of an article (31.12). They were the two newest
 * on every page, which left three articles linked from the index page alone.
 */
describe("the next two articles, at the foot of an article", () => {
  const next = (slug: string, list = insights) =>
    nextInLibrary(list.find((a) => a.slug === slug)!, list).map((a) => a.slug);

  it("are the next two in the library's order", () => {
    expect(next("what-is-business-differentiation")).toEqual([
      "why-you-cannot-diagnose-yourself",
      "impostor-syndrome-for-freelancers",
    ]);
    // The last of a section hands on to the next section.
    expect(next("impostor-syndrome-for-freelancers")).toEqual([
      "unique-value-proposition",
      "from-best-client-to-one-offer",
    ]);
  });

  it("go round from the last article to the first", () => {
    expect(next("starting-a-freelance-business")).toEqual([
      "what-is-business-differentiation",
      "why-you-cannot-diagnose-yourself",
    ]);
  });

  it("start from the top for an article that is in no section, and never show one left out", () => {
    for (const slug of LEFT_OUT) {
      expect(next(slug)).toEqual(["what-is-business-differentiation", "why-you-cannot-diagnose-yourself"]);
    }
    for (const list of [insights, insightsEn]) {
      for (const a of list) {
        const shown = nextInLibrary(a, list).map((i) => i.slug);
        expect(shown, a.slug).toHaveLength(2);
        expect(shown, a.slug).not.toContain(a.slug);
        expect(shown.filter((s) => LEFT_OUT.includes(s)), a.slug).toEqual([]);
      }
    }
  });

  it("reach every listed article from two others, in both languages", () => {
    for (const list of [insights, insightsEn]) {
      const reached = new Map<string, number>();
      for (const a of list.filter((i) => i.section)) {
        for (const n of nextInLibrary(a, list)) reached.set(n.slug, (reached.get(n.slug) ?? 0) + 1);
      }
      for (const a of list.filter((i) => i.section)) {
        expect(reached.get(a.slug) ?? 0, a.slug).toBeGreaterThanOrEqual(2);
      }
    }
  });
});
