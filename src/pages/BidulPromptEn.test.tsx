import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { axe } from "vitest-axe";
import { MemoryRouter } from "react-router-dom";
import BidulPromptEn from "./BidulPromptEn";
import BidulPrompt from "./BidulPrompt";
import { BACK_TO_ASKING, bidulPromptEn } from "@/lib/bidulPromptEn";

const trackEvent = vi.fn();
const trackCtaClick = vi.fn();
vi.mock("@/lib/analytics", () => ({
  trackEvent: (name: string) => trackEvent(name),
  trackCtaClick: (name: string) => trackCtaClick(name),
}));

/**
 * /en/bidul/prompt (31.12), the text for a chat in English. The same tests as
 * BidulPrompt.test.tsx, in English, so the English page does what the Hebrew
 * one does. Plus what only a second language needs: no Hebrew on the page, its
 * own count for a copy, and the language link to the same page, both ways.
 */
const writeText = vi.fn();
const COPY = "Copy the text";
/** Any word on payment. The page gives, and says nothing about money. */
const PAY = /\bfree\b|no cost|no charge|free of charge|complimentary|discount|special (price|offer)|\bpay(ment|ing)?\b/i;

const renderPage = () =>
  render(
    <MemoryRouter>
      <BidulPromptEn />
    </MemoryRouter>
  );
const copyButtons = () => screen.getAllByRole("button", { name: COPY });

/** Hebrew text that is not inside an element marked lang="he" (the language link). */
function hebrewOutsideLangHe(root: HTMLElement): string[] {
  const found: string[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = n.textContent ?? "";
    if (/[\u0590-\u05FF]/.test(text) && !n.parentElement?.closest('[lang="he"]')) found.push(text);
  }
  return found;
}

describe("BidulPromptEn, the five questions as a text for a chat, in English", () => {
  beforeEach(() => {
    trackEvent.mockClear();
    trackCtaClick.mockClear();
    writeText.mockReset();
    writeText.mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
  });

  it("has no detectable a11y violations, before and after a copy", async () => {
    const { container } = renderPage();
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(copyButtons()[0]);
    await screen.findByText(/The text is copied/);
    expect(await axe(container)).toHaveNoViolations();
  }, 20000);

  it("exposes exactly one h1, and asks the reader to fill in nothing", () => {
    const { container } = renderPage();
    expect(container.querySelectorAll("h1").length).toBe(1);
    expect(container.querySelectorAll("input, textarea, select").length).toBe(0);
  });

  it("has no Hebrew on the page except the link back to Hebrew", async () => {
    const { container } = renderPage();
    expect(hebrewOutsideLangHe(container)).toEqual([]);
    fireEvent.click(copyButtons()[0]);
    await screen.findByText(/The text is copied/);
    expect(hebrewOutsideLangHe(container)).toEqual([]);
  });

  it("sets the document to English, left to right, with hreflang to both versions", () => {
    renderPage();
    expect(document.documentElement.lang).toBe("en");
    expect(document.documentElement.dir).toBe("ltr");
    const alt = (h: string) =>
      document.head.querySelector(`link[rel="alternate"][hreflang="${h}"]`)?.getAttribute("href");
    expect(alt("he")).toBe("https://corsys.co.il/bidul/prompt/");
    expect(alt("en")).toBe("https://corsys.co.il/en/bidul/prompt/");
    expect(alt("x-default")).toBe("https://corsys.co.il/bidul/prompt/");
  });

  it("links to the same page in Hebrew, and the Hebrew page links here", () => {
    const en = renderPage();
    const toHe = Array.from(en.container.querySelectorAll('a[lang="he"]')).map((a) => a.getAttribute("href"));
    expect(toHe.length).toBeGreaterThan(0);
    for (const href of toHe) expect(href).toBe("/bidul/prompt/");
    en.unmount();

    const he = render(
      <MemoryRouter>
        <BidulPrompt />
      </MemoryRouter>
    );
    const toEn = Array.from(he.container.querySelectorAll('a[lang="en"]')).map((a) => a.getAttribute("href"));
    expect(toEn.length).toBeGreaterThan(0);
    for (const href of toEn) expect(href).toBe("/en/bidul/prompt/");
    const alt = (h: string) =>
      document.head.querySelector(`link[rel="alternate"][hreflang="${h}"]`)?.getAttribute("href");
    expect(alt("en")).toBe("https://corsys.co.il/en/bidul/prompt/");
    expect(document.documentElement.lang).toBe("he");
  });

  it("has the Hebrew page's sections, in the same order", () => {
    const ids = (root: HTMLElement) =>
      Array.from(root.querySelectorAll("section[aria-labelledby]")).map((s) => s.getAttribute("aria-labelledby"));
    const en = renderPage();
    const english = ids(en.container);
    const steps = en.container.querySelectorAll("ol > li").length;
    const limits = en.container.querySelectorAll("ul.bp-limits > li").length;
    en.unmount();
    const he = render(
      <MemoryRouter>
        <BidulPrompt />
      </MemoryRouter>
    );
    expect(english).toEqual(ids(he.container));
    expect(steps).toBe(he.container.querySelectorAll("ol > li").length);
    expect(limits).toBe(he.container.querySelectorAll("ul.bp-limits > li").length);
  });

  it("shows the whole text on the page, as it is copied, left to right", () => {
    const { container } = renderPage();
    const pre = container.querySelector("pre");
    expect(pre?.textContent).toBe(bidulPromptEn());
    expect(pre?.getAttribute("dir")).toBe("ltr");
  });

  it("copies the text from the first screen, counts it apart from the Hebrew copy, and says what to do next", async () => {
    renderPage();
    fireEvent.click(copyButtons()[0]);
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    expect(writeText.mock.calls[0][0]).toBe(bidulPromptEn());
    expect(trackEvent).toHaveBeenCalledWith("bidul_prompt_en_copy");
    expect(trackEvent).not.toHaveBeenCalledWith("bidul_prompt_copy");
    expect((await screen.findByText(/The text is copied/)).textContent).toContain("paste it and send");
  });

  it("copies from under the text too, and answers beside the button that was pressed", async () => {
    renderPage();
    fireEvent.click(copyButtons()[1]);
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    const said = await screen.findAllByText(/The text is copied/);
    expect(said).toHaveLength(1);
    expect(copyButtons()[1].parentElement?.contains(said[0])).toBe(true);
  });

  it("says so when the browser refuses the copy, and how to copy by hand", async () => {
    writeText.mockRejectedValue(new Error("denied"));
    renderPage();
    fireEvent.click(copyButtons()[0]);
    expect((await screen.findByText(/The copy did not work/)).textContent).toContain("select the text");
  });

  it("says what the text was checked against, and what to write when the chat drifts", () => {
    renderPage();
    expect(
      screen.getByText(/checked in eight conversations with Claude's models/).textContent
    ).toContain("it was not checked");
    expect(document.body.textContent).toContain(`"${BACK_TO_ASKING}"`);
  });

  it("ends with one step to Erez in the English chat, and a way back to the page that keeps the writing in the browser", () => {
    renderPage();
    const chat = screen.getByRole("link", { name: /Send me the sentence/ });
    const href = chat.getAttribute("href") ?? "";
    expect(href).toMatch(/^https:\/\/wa\.me\/\d+\?text=/);
    expect(decodeURIComponent(href)).toContain("Hi Erez, I found your site.");
    fireEvent.click(chat);
    expect(trackCtaClick).toHaveBeenCalledWith("whatsapp_en_bidul_prompt");
    expect(
      screen.getByRole("link", { name: "The same five questions, as a page on the site" }).getAttribute("href")
    ).toBe("/en/bidul/");
  });

  it("says nothing about payment, and names no time for a reply", () => {
    renderPage();
    const body = document.body.textContent ?? "";
    expect(body).not.toMatch(PAY);
    expect(body).not.toMatch(/business day|within \d+ hours/i);
  });
});
