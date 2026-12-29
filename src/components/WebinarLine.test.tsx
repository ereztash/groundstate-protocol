import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { axe } from "vitest-axe";
import WebinarLine from "@/components/WebinarLine";
import { nextWebinar, WEBINARS } from "@/lib/webinar";

const first = WEBINARS[0];
const START = Date.parse(first.start);

describe("the webinar line", () => {
  beforeEach(() => vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"] }));
  afterEach(() => vi.useRealTimers());

  it("says the day, the date and the hour it really starts", () => {
    for (const w of WEBINARS) {
      const at = new Date(w.start);
      const il = (o: Intl.DateTimeFormatOptions) =>
        new Intl.DateTimeFormat("he-IL", { timeZone: "Asia/Jerusalem", ...o }).format(at);
      expect(w.text).toContain(`${il({ weekday: "long" })}, ${il({ day: "numeric", month: "numeric" })}, `);
      expect(w.text).toContain(`בשעה ${il({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" })}`);
      expect(w.url).toMatch(/^https:\/\/maapes-events\.vercel\.app\/[a-z0-9-]+\/\?src=site$/);
    }
  });

  it("shows the line and its sign up link until the webinar starts", () => {
    vi.setSystemTime(START - 60_000);
    const { container } = render(<WebinarLine />);
    expect(container.textContent).toContain(first.text);
    expect(screen.getByRole("link")).toHaveAttribute("href", first.url);
  });

  it("is gone from the start on, also on a page that was left open", () => {
    vi.setSystemTime(START - 60_000);
    const open = render(<WebinarLine />);
    act(() => void vi.advanceTimersByTime(60_000));
    expect(open.container.textContent).not.toContain(first.text);
    expect(nextWebinar(START, [first])).toBeUndefined();
  });

  it("takes the nearest one that has not started", () => {
    const later = { ...first, start: "2027-02-02T20:00:00+02:00" };
    expect(nextWebinar(START - 1, [later, first])).toBe(first);
    expect(nextWebinar(START, [later, first])).toBe(later);
  });

  it("has no accessibility violations", async () => {
    vi.setSystemTime(START - 60_000);
    const { container } = render(<WebinarLine />);
    vi.useRealTimers();
    expect((await axe(container)).violations).toEqual([]);
  });
});
