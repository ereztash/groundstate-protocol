import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { insights } from "@/lib/insightsHe";
import { insightsEn } from "@/lib/insightsEn";
import { GLOSSARY_SLUG, glossaryTerms, type Insight } from "@/lib/insights";
import { approvedClients } from "@/lib/clients";
import InsightsIndex from "./InsightsIndex";
import InsightsIndexEn from "./InsightsIndexEn";

/**
 * The glossary (11.12), the second index of the articles page, by term, next
 * to the one by question. Each term is a heading with an anchor, a definition
 * condensed from the article it links to, and the link. The index page reads
 * the terms from the glossary's own headings, so these tests hold the
 * glossary itself and that the page shows exactly its terms.
 */
const CASES = [
  { list: insights, n: 15, locale: "he", Page: InsightsIndex, path: "/insights" },
  { list: insightsEn, n: 14, locale: "en", Page: InsightsIndexEn, path: "/en/insights" },
];

/** Each term's entry: the HTML from its heading to the next one. */
const entries = (g: Insight) => g.html.split(/(?=<h2 id=")/).slice(1);

for (const c of CASES) {
  describe(`${c.path}/glossary`, () => {
    const g = c.list.find((a) => a.slug === GLOSSARY_SLUG)!;
    const terms = glossaryTerms(c.list);

    it("exists, outside the sections and the 'more articles' box", () => {
      expect(g).toBeDefined();
      expect(g.listed).toBe(false);
      expect(g.section).toBeUndefined();
    });

    it("defines each term once, in alphabetical order", () => {
      expect(terms).toHaveLength(c.n);
      expect(new Set(terms.map((t) => t.id)).size).toBe(terms.length);
      const names = terms.map((t) => t.term);
      expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, c.locale)));
    });

    it("gives every term a definition and a link to a listed article in its language", () => {
      const listed = new Set(c.list.filter((a) => a.listed && a.slug !== GLOSSARY_SLUG).map((a) => a.slug));
      const es = entries(g);
      expect(es).toHaveLength(terms.length);
      for (const e of es) {
        expect((e.match(/<p>[\s\S]*?<\/p>/g) ?? []).length).toBeGreaterThanOrEqual(2);
        const hrefs = [...e.matchAll(/href="\.\.\/([^/"]+)\/"/g)].map((m) => m[1]);
        expect(hrefs.length).toBeGreaterThanOrEqual(1);
        for (const h of hrefs) expect(listed.has(h), h).toBe(true);
      }
    });

    it("names no client and gives no amount", () => {
      const text = g.title + g.description + g.html;
      for (const cl of approvedClients) expect(text).not.toContain(cl.name);
      expect(text).not.toMatch(/₪|ש"ח|\$\d/);
    });

    it("is listed on the articles page, every term a link to its own anchor", () => {
      const { container } = render(
        <MemoryRouter initialEntries={[c.path]}>
          <c.Page />
        </MemoryRouter>,
      );
      const links = [...container.querySelectorAll("#terms li a")].map((a) => [a.getAttribute("href"), a.textContent]);
      expect(links).toEqual(terms.map((t) => [`${c.path}/glossary/#${t.id}`, t.term]));
      for (const t of terms) expect(g.html).toContain(`<h2 id="${t.id}"`);
      expect(container.querySelector('nav a[href="#terms"]')).not.toBeNull();
    });
  });
}

describe("the two glossaries", () => {
  it("share their anchors, but for the term from the Hebrew-only case", () => {
    const he = glossaryTerms(insights).map((t) => t.id);
    const en = glossaryTerms(insightsEn).map((t) => t.id);
    expect(he.filter((id) => !en.includes(id))).toEqual(["unit"]);
    expect(en.filter((id) => !he.includes(id))).toEqual([]);
  });
});
