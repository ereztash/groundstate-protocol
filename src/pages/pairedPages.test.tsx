import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import About from "./About";
import Privacy from "./Privacy";
import Accessibility from "./Accessibility";
import Methodology from "./Methodology";

/**
 * The pages that exist in both languages (3.12) pass their own language link
 * to the header and footer: every "English" link on the Hebrew page opens the
 * same page in English, and every "עברית" link on the English page opens the
 * Hebrew one. Without it the link would fall back to the other home page.
 */
const PAGES = [
  ["about", About],
  ["privacy", Privacy],
  ["accessibility", Accessibility],
  ["protocol", Methodology],
] as const;

describe("pages in both languages: the language link goes to the same page", () => {
  for (const [name, Page] of PAGES) {
    for (const lang of ["he", "en"] as const) {
      it(`/${lang === "en" ? "en/" : ""}${name}`, () => {
        const { getAllByRole } = render(
          <MemoryRouter>
            <Page lang={lang} />
          </MemoryRouter>
        );
        const label = lang === "he" ? "English" : "עברית";
        const want = lang === "he" ? `/en/${name}/` : `/${name}/`;
        const hrefs = getAllByRole("link", { name: label }).map((a) => a.getAttribute("href"));
        // Header bar, menu panel and footer.
        expect(hrefs.length).toBeGreaterThanOrEqual(2);
        for (const h of hrefs) expect(h).toBe(want);
      });
    }
  }
});
