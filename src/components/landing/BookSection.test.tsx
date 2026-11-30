import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

import BookSection from "./BookSection";
import { DiagnosticFormProvider, useDiagnosticForm } from "./DiagnosticFormProvider";
import { trackEvent } from "@/lib/analytics";
import type { LeadSource } from "@/lib/web3forms";

// The calendar is a facade (30.11): nothing from Calendly may load until the
// visitor asks for it. These pin that promise and the three ways of asking.

vi.mock("./BookingSection", () => ({
  default: () => <div data-testid="booking-section" />,
}));

vi.mock("./DiagnosticFormSection", () => ({
  default: () => <div data-testid="form-section" />,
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

  it("keeps the form, and counts no calendar, for a visitor on the form tab who taps a CTA", async () => {
    Element.prototype.scrollIntoView = vi.fn();
    const Cta = () => {
      const { requestForm } = useDiagnosticForm();
      return (
        <button type="button" onClick={() => requestForm("hero")}>
          cta
        </button>
      );
    };
    render(
      <DiagnosticFormProvider>
        <Cta />
        <BookSection />
      </DiagnosticFormProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "שארז יחזור אליי" }));
    fireEvent.click(screen.getByRole("button", { name: "cta" }));
    expect(await screen.findByTestId("form-section")).toBeTruthy();
    expect(screen.queryByTestId("booking-section")).toBeNull();
    expect(vi.mocked(trackEvent).mock.calls.filter(([n]) => n === "calendar_open")).toEqual([]);
    // Back on the calendar tab, the button is there and opens it, counted once.
    fireEvent.click(screen.getByRole("button", { name: "לבחור מועד ביומן" }));
    fireEvent.click(button());
    expect(await screen.findByTestId("booking-section")).toBeTruthy();
    expect(vi.mocked(trackEvent).mock.calls.filter(([n]) => n === "calendar_open")).toEqual([
      ["calendar_open", { trigger: "button" }],
    ]);
  });

  it("opens straight away for a link to #book", async () => {
    window.history.replaceState(null, "", "/#book");
    renderBook();
    expect(await screen.findByTestId("booking-section")).toBeTruthy();
    expect(trackEvent).toHaveBeenCalledWith("calendar_open", { trigger: "link" });
  });
});
