import { beforeEach, describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import InsightArticle from "./InsightArticle";
import { insights } from "@/lib/insightsHe";

const renderAt = (slug: string) =>
  render(
    <MemoryRouter initialEntries={[`/insights/${slug}`]}>
      <Routes>
        <Route path="/insights/:slug" element={<InsightArticle lang="he" list={insights} />} />
      </Routes>
    </MemoryRouter>,
  );

/** Whether `a` comes before `b` on the page. */
const before = (a: Element, b: Element) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

describe("the example quote page", () => {
  beforeEach(() => window.localStorage.clear());

  it("shows the full example, then the quote to fill in, then the notes", () => {
    renderAt("price-quote-example");
    const example = screen.getByText(/דנה, סטודיו לפילאטיס ברמת גן/);
    const copy = screen.getByRole("button", { name: "להעתיק את ההצעה" });
    const notes = screen.getByRole("heading", { name: "למה כל חלק כתוב כך" });
    expect(before(example, copy)).toBe(true);
    expect(before(copy, notes)).toBe(true);
    // The heading the opening paragraph links to is still on the page, above the blanks.
    const heading = document.getElementById("blank-template")!;
    expect(heading.textContent).toContain("תבנית ריקה להצעת מחיר");
    expect(before(heading, screen.getByLabelText("שם הלקוח, והעסק שלו"))).toBe(true);
  });

  it("carries the blank template as text, for a reader with no script and for search", () => {
    const { container } = renderAt("price-quote-example");
    expect(container.querySelector("details")!.textContent).toContain("לכבוד: [שם הלקוח, והעסק שלו]");
  });

  it("is on no other article", () => {
    renderAt("how-to-price-a-service");
    expect(screen.queryByRole("button", { name: "להעתיק את ההצעה" })).toBeNull();
  });
});
