import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { axe } from "vitest-axe";
import { MemoryRouter } from "react-router-dom";
import BidulPrompt from "./BidulPrompt";
import { BACK_TO_ASKING, bidulPrompt } from "@/lib/bidulPrompt";

const trackEvent = vi.fn();
const trackCtaClick = vi.fn();
vi.mock("@/lib/analytics", () => ({
  trackEvent: (name: string) => trackEvent(name),
  trackCtaClick: (name: string) => trackCtaClick(name),
}));

const writeText = vi.fn();
const COPY = "להעתיק את הנוסח";
/** Any word on payment. The page gives, and says nothing about money. */
const PAY = /תשלום|לשלם|בחינם|חינם|ללא עלות|בלי עלות|מחיר מיוחד|הנחה/;

const renderPage = () =>
  render(
    <MemoryRouter>
      <BidulPrompt />
    </MemoryRouter>
  );
const copyButtons = () => screen.getAllByRole("button", { name: COPY });

describe("BidulPrompt, the five questions as a text for a chat", () => {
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
    await screen.findByText(/הנוסח הועתק/);
    expect(await axe(container)).toHaveNoViolations();
  }, 20000);

  it("exposes exactly one h1, and asks the reader to fill in nothing", () => {
    const { container } = renderPage();
    expect(container.querySelectorAll("h1").length).toBe(1);
    expect(container.querySelectorAll("input, textarea, select").length).toBe(0);
  });

  it("shows the whole text on the page, as it is copied", () => {
    const { container } = renderPage();
    expect(container.querySelector("pre")?.textContent).toBe(bidulPrompt());
  });

  it("copies the text from the first screen, counts it, and says what to do next", async () => {
    renderPage();
    fireEvent.click(copyButtons()[0]);
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    expect(writeText.mock.calls[0][0]).toBe(bidulPrompt());
    expect(trackEvent).toHaveBeenCalledWith("bidul_prompt_copy");
    expect((await screen.findByText(/הנוסח הועתק/)).textContent).toContain("מדביקים ושולחים");
  });

  it("copies from under the text too, and answers beside the button that was pressed", async () => {
    renderPage();
    fireEvent.click(copyButtons()[1]);
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    const said = await screen.findAllByText(/הנוסח הועתק/);
    expect(said).toHaveLength(1);
    expect(copyButtons()[1].parentElement?.contains(said[0])).toBe(true);
  });

  it("says so when the browser refuses the copy, and how to copy by hand", async () => {
    writeText.mockRejectedValue(new Error("denied"));
    renderPage();
    fireEvent.click(copyButtons()[0]);
    expect((await screen.findByText(/ההעתקה לא הצליחה/)).textContent).toContain("לסמן את הנוסח");
  });

  it("says what the text was checked against, and what to write when the chat drifts", () => {
    renderPage();
    expect(screen.getByText(/נבדק בארבע שיחות מול המודלים של Claude/).textContent).toContain(
      "הוא לא נבדק"
    );
    expect(document.body.textContent).toContain(`"${BACK_TO_ASKING}"`);
  });

  it("ends with one step to Erez, and a way back to the page that keeps the writing in the browser", () => {
    renderPage();
    const chat = screen.getByRole("link", { name: /לשלוח לי את המשפט/ });
    expect(chat.getAttribute("href")).toMatch(/^https:\/\/wa\.me\/\d+\?text=/);
    fireEvent.click(chat);
    expect(trackCtaClick).toHaveBeenCalledWith("whatsapp_bidul_prompt");
    expect(screen.getByRole("link", { name: "אותן חמש שאלות, כדף באתר" }).getAttribute("href")).toBe(
      "/bidul/"
    );
  });

  it("says nothing about payment", () => {
    renderPage();
    expect(document.body.textContent ?? "").not.toMatch(PAY);
  });
});
