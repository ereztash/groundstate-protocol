import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { axe } from "vitest-axe";
import WebinarLine from "@/components/WebinarLine";
import { comingWebinars, WEBINARS } from "@/lib/webinar";

const [first, second] = WEBINARS;
const START = Date.parse(first.start);

describe("the webinar lines", () => {
  beforeEach(() => vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"] }));
  afterEach(() => vi.useRealTimers());

  it("says the day, the date and the hour it really starts", () => {
    for (const w of WEBINARS) {
      const at = new Date(w.start);
      const il = (o: Intl.DateTimeFormatOptions) =>
        new Intl.DateTimeFormat("he-IL", { timeZone: "Asia/Jerusalem", ...o }).format(at);
      expect(w.when).toBe(
        `${il({ weekday: "long" })}, ${il({ day: "numeric", month: "numeric" })}, ` +
          `בשעה ${il({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" })}`,
      );
      expect(w.url).toMatch(/^https:\/\/maapes-events\.vercel\.app\/[a-z0-9-]+\/$/);
    }
  });

  it("shows every coming webinar with its own sign up link, nearest first", () => {
    vi.setSystemTime(START - 60_000);
    const { container } = render(<WebinarLine />);
    for (const w of [first, second]) expect(container.textContent).toContain(`ב${w.when}, ${w.about}`);
    expect(screen.getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual([
      `${first.url}?src=site`,
      `${second.url}?src=site`,
    ]);
  });

  it("drops each line at its own start, also on a page that was left open", () => {
    vi.setSystemTime(START - 60_000);
    const { container } = render(<WebinarLine />);
    act(() => void vi.advanceTimersByTime(60_000));
    expect(container.textContent).not.toContain(first.about);
    expect(container.textContent).toContain(second.about);
    act(() => void vi.advanceTimersByTime(Date.parse(second.start) - START));
    expect(container).toBeEmptyDOMElement();
  });

  it("lists what has not started, nearest first", () => {
    const later = { ...first, start: "2027-02-02T20:00:00+02:00" };
    expect(comingWebinars(START - 1, [later, first])).toEqual([first, later]);
    expect(comingWebinars(START, [later, first])).toEqual([later]);
    expect(comingWebinars(Date.parse(later.start), [later, first])).toEqual([]);
  });

  it("has no accessibility violations", async () => {
    vi.setSystemTime(START - 60_000);
    const { container } = render(<WebinarLine />);
    vi.useRealTimers();
    expect((await axe(container)).violations).toEqual([]);
  });
});
