import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

import BookSection from "./BookSection";
import { DiagnosticFormProvider } from "./DiagnosticFormProvider";
import { trackEvent } from "@/lib/analytics";
import type { LeadSource } from "@/lib/web3forms";

// The calendar is a facade (30.11): nothing from Calendly may load until the
// visitor asks for it. These pin that promise and the three ways of asking.

vi.mock("./BookingSection", () => ({
  default: () => <div data-testid="booking-section" />,
}));

vi.mock("@/lib/analytics", async (orig) => ({
  ...(await orig<typeof import("@/lib/analytics")>()),
  trackEvent: vi.fn(),
}));

const renderBook = (initialSource: LeadSource | null = null) =>
  render(
    <DiagnosticFormProvider initialSource={initialSource}>
      <BookSection />
    </DiagnosticFormProvider>,
  );

const button = () => screen.getByRole("link", { name: /לבחירת מועד ביומן/ });

beforeEach(() => {
  vi.mocked(trackEvent).mockClear();
  window.history.replaceState(null, "", "/");
});

describe("booking calendar facade", () => {
  it("shows a button, not the calendar, until the visitor asks", () => {
    renderBook();
    expect(screen.queryByTestId("booking-section")).toBeNull();
    expect(document.querySelector("iframe")).toBeNull();
    // A real link, so it opens the calendar before the code runs, or without it.
    expect(button().getAttribute("href")).toMatch(/^https:\/\/calendly\.com\//);
  });

  it("opens the calendar in the page on the button, and counts it once", async () => {
    renderBook();
    fireEvent.click(button());
    expect(await screen.findByTestId("booking-section")).toBeTruthy();
    expect(screen.queryByRole("link", { name: /לבחירת מועד ביומן/ })).toBeNull();
    expect(vi.mocked(trackEvent).mock.calls.filter(([n]) => n === "calendar_open")).toEqual([
      ["calendar_open", { trigger: "button" }],
    ]);
  });

  it("leaves a new-window click to the browser", () => {
    renderBook();
    const notPrevented = fireEvent.click(button(), { ctrlKey: true });
    expect(notPrevented).toBe(true);
    expect(screen.queryByTestId("booking-section")).toBeNull();
  });

  it("opens straight away for a visitor a CTA sent here", async () => {
    renderBook("hero");
    expect(await screen.findByTestId("booking-section")).toBeTruthy();
    expect(trackEvent).toHaveBeenCalledWith("calendar_open", { trigger: "cta" });
  });

  it("opens straight away for a link to #book", async () => {
    window.history.replaceState(null, "", "/#book");
    renderBook();
    expect(await screen.findByTestId("booking-section")).toBeTruthy();
    expect(trackEvent).toHaveBeenCalledWith("calendar_open", { trigger: "link" });
  });
});
