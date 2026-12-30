import { describe, it, expect } from "vitest";
import { render, fireEvent, within } from "@testing-library/react";
import { axe } from "vitest-axe";
import { MemoryRouter } from "react-router-dom";
import SiteHeader from "./SiteHeader";

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <SiteHeader />
    </MemoryRouter>
  );

describe("SiteHeader", () => {
  it("renders brand, the four nav links, and the CTA", () => {
    const { getByLabelText, getAllByRole, getByRole } = renderAt("/about");
    expect(getByLabelText(/COR-SYS/)).toBeInTheDocument();
    const links = getAllByRole("link").map((a) => a.getAttribute("href") || "");
    expect(links.some((h) => h.endsWith("/bidul/"))).toBe(true);
    expect(links.some((h) => h.endsWith("/protocol/"))).toBe(true);
    expect(links.some((h) => h.endsWith("/insights/"))).toBe(true);
    expect(links.some((h) => h.endsWith("/about/"))).toBe(true);
    // CTA deep-links to the booking block.
    expect(getByRole("link", { name: /שיחת התאמה, 30 דקות/ }).getAttribute("href")).toContain(
      "#book"
    );
  });

  it("mobile menu toggles aria-expanded and reveals the nav panel", () => {
    const { getByRole, queryByRole } = renderAt("/insights");
    const toggle = getByRole("button", { name: /תפריט/ });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(queryByRole("navigation", { name: "" })).toBeDefined();
    // Panel is absent until opened.
    expect(document.getElementById("site-nav-mobile")).toBeNull();

    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    const panel = document.getElementById("site-nav-mobile");
    expect(panel).not.toBeNull();
    // The four nav links (the five questions first, 2026-11-26), the English
    // page, then WhatsApp (2026-10-01).
    const panelLinks = within(panel as HTMLElement).getAllByRole("link");
    expect(panelLinks.length).toBe(6);
    expect(panelLinks[0].getAttribute("href")).toMatch(/\/bidul\/$/);
    expect(panelLinks[4].getAttribute("href")).toMatch(/\/en\/$/);
    expect(panelLinks[4].getAttribute("lang")).toBe("en");
    expect(panelLinks[5].getAttribute("href")).toMatch(/^https:\/\/wa\.me\/972524545963\?text=/);
    // The dark-mode switch is in the menu on phones, as a toggle button.
    const themeToggle = within(panel as HTMLElement).getByRole("button", { name: "מצב כהה" });
    expect(themeToggle.getAttribute("aria-pressed")).toBe("false");

    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(document.getElementById("site-nav-mobile")).toBeNull();
  });

  it("in English: only the English articles in the nav, a link back to Hebrew, the CTA on the page's own #book", () => {
    const { getByRole, queryByRole } = render(
      <MemoryRouter initialEntries={["/en"]}>
        <SiteHeader lang="en" />
      </MemoryRouter>
    );
    expect(queryByRole("link", { name: "הפרוטוקול" })).toBeNull();
    expect(getByRole("link", { name: "Articles" }).getAttribute("href")).toMatch(/\/en\/insights\/$/);
    const back = getByRole("link", { name: "עברית" });
    expect(back.getAttribute("lang")).toBe("he");
    expect(getByRole("link", { name: "Fit call, 30 min" }).getAttribute("href")).toBe("#book");
    expect(getByRole("button", { name: "Dark mode" })).toBeTruthy();
  });

  it("on an English article: the language link goes to the same article in Hebrew, the CTA to the English home page's form", () => {
    const { getByRole } = render(
      <MemoryRouter initialEntries={["/en/insights/how-to-price-a-service"]}>
        <SiteHeader lang="en" otherTo="/insights/how-to-price-a-service" />
      </MemoryRouter>
    );
    expect(getByRole("link", { name: "עברית" }).getAttribute("href")).toBe("/insights/how-to-price-a-service");
    expect(getByRole("link", { name: "Fit call, 30 min" }).getAttribute("href")).toBe("/en/#book");
  });

  it("points the language link at otherTo, and at the other home page without it (3.12)", () => {
    for (const [lang, otherTo, want] of [
      ["he", "/en/about/", "/en/about/"],
      ["en", "/about/", "/about/"],
      // A page with no English version passes nothing: the English home page.
      ["he", undefined, "/en/"],
    ] as const) {
      const { getAllByRole, unmount } = render(
        <MemoryRouter initialEntries={["/x"]}>
          <SiteHeader lang={lang} otherTo={otherTo} />
        </MemoryRouter>
      );
      const name = lang === "he" ? "English" : "עברית";
      const hrefs = getAllByRole("link", { name }).map((a) => a.getAttribute("href"));
      expect(hrefs.length).toBeGreaterThan(0);
      for (const h of hrefs) expect(h).toBe(want);
      unmount();
    }
  });

  it("in English, the nav names only pages that exist in English", () => {
    const { getAllByRole } = render(
      <MemoryRouter initialEntries={["/en/about"]}>
        <SiteHeader lang="en" />
      </MemoryRouter>
    );
    const hrefs = getAllByRole("link").map((a) => a.getAttribute("href") || "");
    expect(hrefs.filter((h) => h.startsWith("/en/")).sort()).toEqual(
      expect.arrayContaining(["/en/about/", "/en/bidul/", "/en/insights/", "/en/protocol/"])
    );
    // /en/protocol and /en/bidul exist from 3.12. The five questions come
    // first, as they do in Hebrew: the one page that gives before any contact.
    const nav = hrefs.filter((h) => ["/en/about/", "/en/bidul/", "/en/insights/", "/en/protocol/"].includes(h));
    expect(nav[0]).toBe("/en/bidul/");
  });

  it("has no detectable a11y violations (axe)", async () => {
    const { container } = renderAt("/");
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
