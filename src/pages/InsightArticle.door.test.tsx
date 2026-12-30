import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import InsightArticle from "./InsightArticle";
import { insights } from "@/lib/insightsHe";
import { insightsEn } from "@/lib/insightsEn";

/**
 * A door page (step: sentence) carries no word on payment anywhere on the
 * rendered page, footer included. The live check on 23.11 found the footer's
 * "ללא עלות" still on the first door page after the call box was removed.
 */
const PAY = /תשלום|ללא עלות|בלי עלות|בחינם|חינם/;

const renderAt = (slug: string) =>
  render(
    <MemoryRouter initialEntries={[`/insights/${slug}`]}>
      <Routes>
        <Route path="/insights/:slug" element={<InsightArticle lang="he" list={insights} />} />
      </Routes>
    </MemoryRouter>
  );

describe("door pages, rendered", () => {
  const doors = insights.filter((i) => i.step === "sentence");

  it("exist", () => {
    expect(doors.length).toBeGreaterThan(0);
  });

  it.each(doors.map((d) => d.slug))("%s shows no word on payment, and its step opens WhatsApp", (slug) => {
    const { container, getByRole } = renderAt(slug);
    expect(container.textContent).not.toMatch(PAY);
    expect(getByRole("link", { name: /לכתוב בוואטסאפ/ }).getAttribute("href")).toContain("wa.me");
    // criterion 12: the answer is the result Erez promises, not only a method
    expect(container.textContent).toContain("בליווי של 30 יום אנחנו בונים יחד את המשפט, את המחיר ואת הפנייה הראשונה");
  });

  it("an ordinary article keeps the call box", () => {
    const plain = insights.find((i) => i.step !== "sentence")!;
    const { container } = renderAt(plain.slug);
    expect(container.textContent).toContain("שיחת התאמה");
  });
});

/**
 * The English door (2.12): the same step in English, no word on payment on the
 * whole rendered page, the document in English and left to right, and hreflang
 * links to both sides of the pair.
 */
const PAY_EN = /\bfree\b|no cost|no charge|free of charge|complimentary|discount/i;

const renderEn = (slug: string) =>
  render(
    <MemoryRouter initialEntries={[`/en/insights/${slug}`]}>
      <Routes>
        <Route path="/en/insights/:slug" element={<InsightArticle lang="en" list={insightsEn} />} />
      </Routes>
    </MemoryRouter>
  );

describe("English articles, rendered", () => {
  it.each(insightsEn.map((d) => d.slug))("%s is an English door page with its Hebrew pair", (slug) => {
    const { container, getByRole, getAllByRole, unmount } = renderEn(slug);
    expect(container.textContent).not.toMatch(PAY_EN);
    const door = getByRole("link", { name: /Write on WhatsApp/ }).getAttribute("href")!;
    expect(new URL(door).searchParams.get("text")).toContain("my sentence today");
    expect(container.textContent).toContain("we build three things together");
    expect(document.documentElement.lang).toBe("en");
    expect(document.documentElement.dir).toBe("ltr");
    const alt = (h: string) =>
      document.head.querySelector(`link[rel="alternate"][hreflang="${h}"]`)?.getAttribute("href");
    expect(alt("en")).toBe(`https://corsys.co.il/en/insights/${slug}/`);
    expect(alt("he")).toBe(`https://corsys.co.il/insights/${slug}/`);
    // The header's language link goes to the same article in Hebrew.
    const hebrew = getAllByRole("link", { name: "עברית" }).map((a) => a.getAttribute("href"));
    expect(hebrew).toContain(`/insights/${slug}/`);
    unmount();
    // Leaving the page puts the document back to the site's default.
    expect(document.documentElement.lang).toBe("he");
  });

  it("a Hebrew article with an English version points to it", () => {
    const slug = insightsEn[0].slug;
    const { getAllByRole, unmount } = renderAt(slug);
    const english = getAllByRole("link", { name: "English" }).map((a) => a.getAttribute("href"));
    expect(english).toContain(`/en/insights/${slug}/`);
    expect(
      document.head.querySelector('link[rel="alternate"][hreflang="en"]')?.getAttribute("href")
    ).toBe(`https://corsys.co.il/en/insights/${slug}/`);
    unmount();
  });
});
