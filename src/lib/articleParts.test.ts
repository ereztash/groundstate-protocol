import { describe, it, expect } from "vitest";
import { articleParts } from "./articleParts";
import { insights } from "./insightsHe";

describe("an article's text, cut where a tool sits", () => {
  it("is one part when no tool is marked", () => {
    expect(articleParts("<p>a</p>")).toEqual([{ html: "<p>a</p>" }]);
    expect(articleParts("")).toEqual([{ html: "" }]);
  });

  it("gives the text before the tool, the tool, and the text after it", () => {
    expect(articleParts('<p>a</p>\n<div data-tool="quote"></div>\n<h2>b</h2>')).toEqual([
      { html: "<p>a</p>\n" },
      { tool: "quote" },
      { html: "\n<h2>b</h2>" },
    ]);
  });

  it("drops an empty part at either end", () => {
    expect(articleParts('<div data-tool="quote"></div>')).toEqual([{ tool: "quote" }]);
  });

  it("finds the quote in the example article, after the heading the page links to", () => {
    const parts = articleParts(insights.find((i) => i.slug === "price-quote-example")!.html);
    expect(parts.map((p) => ("tool" in p ? p.tool : "text"))).toEqual(["text", "quote", "text"]);
    const before = (parts[0] as { html: string }).html;
    expect(before).toContain('id="blank-template"');
    expect(before).toContain("תבנית ריקה להצעת מחיר");
  });

  it("leaves every other Hebrew article in one part", () => {
    for (const i of insights.filter((x) => x.slug !== "price-quote-example")) {
      expect(articleParts(i.html).length, i.slug).toBe(1);
    }
  });
});
