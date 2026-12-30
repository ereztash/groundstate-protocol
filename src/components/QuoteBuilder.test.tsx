import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { axe } from "vitest-axe";
import QuoteBuilder from "./QuoteBuilder";
import { FIELDS } from "@/lib/quote";

const trackEvent = vi.fn();
vi.mock("@/lib/analytics", () => ({ trackEvent: (name: string) => trackEvent(name) }));

const writeText = vi.fn();
const KEY = "cor.quote.v1";

const blank = (name: string) => screen.getByLabelText(name);
const write = (name: string, value: string) => fireEvent.change(blank(name), { target: { value } });
const copy = () => fireEvent.click(screen.getByRole("button", { name: "להעתיק את ההצעה" }));

describe("the quote a reader fills in on the page", () => {
  beforeEach(() => {
    window.localStorage.clear();
    trackEvent.mockClear();
    writeText.mockReset();
    writeText.mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("shows a blank for every field, and none is required", () => {
    render(<QuoteBuilder />);
    for (const f of Object.values(FIELDS)) expect(blank(f.label ?? f.hint)).toBeTruthy();
    expect(document.querySelectorAll("[required]").length).toBe(0);
  });

  it("copies the blank template before anything is written, and counts it apart", async () => {
    render(<QuoteBuilder />);
    copy();
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    expect(writeText.mock.calls[0][0]).toContain("לכבוד: [שם הלקוח, והעסק שלו]");
    expect(trackEvent).toHaveBeenCalledWith("quote_copy_blank");
    expect(trackEvent).not.toHaveBeenCalledWith("quote_copy");
    expect((await screen.findByText(/ההצעה הועתקה/)).textContent).toContain("הועתקו בסוגריים מרובעים");
  });

  it("copies what was written, with the day and the balance worked out", async () => {
    render(<QuoteBuilder />);
    write("שם הלקוח, והעסק שלו", "דנה, סטודיו לפילאטיס");
    write("הסכום לכל העבודה", "8500");
    write("הסכום הראשון", "2500");
    write("היום שבו מתחילים", "2027-01-03");
    expect(screen.getByText("יום ראשון")).toBeTruthy();
    copy();
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    const text = writeText.mock.calls[0][0] as string;
    expect(text).toContain("לכבוד: דנה, סטודיו לפילאטיס");
    expect(text).toContain("הסכום הראשון הוא 2,500 ₪, ביום ראשון, 3.1.2027, היום שבו מתחילים. היתרה, 6,000 ₪,");
    expect(text).toContain("כדי להתחיל ב-3.1, מספיק");
    expect(trackEvent).toHaveBeenCalledWith("quote_copy");
  });

  it("copies the headings too, where the browser takes both forms", async () => {
    const written: Record<string, Blob>[] = [];
    vi.stubGlobal(
      "ClipboardItem",
      class {
        constructor(items: Record<string, Blob>) {
          written.push(items);
        }
      },
    );
    const writeBoth = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { write: writeBoth, writeText } });
    render(<QuoteBuilder />);
    write("דבר שני שהלקוח מקבל", "דף אחד");
    copy();
    await waitFor(() => expect(writeBoth).toHaveBeenCalledTimes(1));
    expect(Object.keys(written[0]).sort()).toEqual(["text/html", "text/plain"]);
    expect(writeText).not.toHaveBeenCalled();
  });

  it("counts the first blank written once", () => {
    render(<QuoteBuilder />);
    write("שם הלקוח, והעסק שלו", "ד");
    write("שם הלקוח, והעסק שלו", "דנה");
    write("מה כבר עובד אצלו", "חברה מביאה חברה");
    expect(trackEvent.mock.calls.filter(([name]) => name === "quote_start").length).toBe(1);
  });

  it("keeps what was written in this browser, and brings it back", () => {
    const first = render(<QuoteBuilder />);
    write("מה נשאר אצל הלקוח", "הצילום והפרסום הממומן");
    expect(JSON.parse(window.localStorage.getItem(KEY)!)).toEqual({ out: "הצילום והפרסום הממומן" });
    first.unmount();
    render(<QuoteBuilder />);
    expect((blank("מה נשאר אצל הלקוח") as HTMLTextAreaElement).value).toBe("הצילום והפרסום הממומן");
  });

  it("clears only after a second yes, and then keeps nothing", () => {
    render(<QuoteBuilder />);
    expect(screen.queryByRole("button", { name: "לנקות הכול" })).toBeNull();
    write("מה כבר עובד אצלו", "חברה מביאה חברה");
    fireEvent.click(screen.getByRole("button", { name: "לנקות הכול" }));
    fireEvent.click(screen.getByRole("button", { name: "להשאיר" }));
    expect((blank("מה כבר עובד אצלו") as HTMLTextAreaElement).value).toBe("חברה מביאה חברה");
    fireEvent.click(screen.getByRole("button", { name: "לנקות הכול" }));
    fireEvent.click(screen.getByRole("button", { name: "כן, לנקות" }));
    expect((blank("מה כבר עובד אצלו") as HTMLTextAreaElement).value).toBe("");
    expect(window.localStorage.getItem(KEY)).toBeNull();
  });

  it("asks what the client will hold when the list names help", () => {
    render(<QuoteBuilder />);
    write("דבר אחד שאפשר להחזיק ביד, ולמה הוא משמש", "ליווי צמוד");
    expect(screen.getByText('"ליווי" קשה לבדוק בסוף אם נמסר. מה הלקוח יחזיק ביד?')).toBeTruthy();
    write("דבר אחד שאפשר להחזיק ביד, ולמה הוא משמש", "תוכנית לכל שבוע");
    expect(screen.queryByText(/קשה לבדוק בסוף/)).toBeNull();
  });

  it("opens the quote as text when the browser refuses to copy", async () => {
    writeText.mockRejectedValue(new Error("denied"));
    const { container } = render(<QuoteBuilder />);
    write("שם הלקוח, והעסק שלו", "דנה");
    copy();
    expect(await screen.findByText(/ההעתקה לא עבדה בדפדפן הזה/)).toBeTruthy();
    const details = container.querySelector("details")!;
    expect(details.open).toBe(true);
    expect(details.textContent).toContain("לכבוד: דנה");
  });

  it("ignores a saved value that is not text", () => {
    window.localStorage.setItem(KEY, JSON.stringify({ client: 7, from: "נועה", other: "x" }));
    render(<QuoteBuilder />);
    expect((blank("שם הלקוח, והעסק שלו") as HTMLInputElement).value).toBe("");
    expect((blank("השם שלכם, ומה אתם עושים") as HTMLInputElement).value).toBe("נועה");
  });

  it("has no detectable a11y violations (axe)", async () => {
    const { container } = render(<QuoteBuilder />);
    write("דבר אחד שאפשר להחזיק ביד, ולמה הוא משמש", "ליווי צמוד");
    expect(await axe(container)).toHaveNoViolations();
  });
});
