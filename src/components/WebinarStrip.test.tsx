import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { axe } from "vitest-axe";
import WebinarStrip from "@/components/WebinarStrip";
import { WEBINARS } from "@/lib/webinar";

const [first, second] = WEBINARS;
const START = Date.parse(first.start);
const MIN = 60_000;
const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms));
/** A page left open until `at`: the last minute of the way runs on the timer. */
const until = (at: number) => {
  vi.setSystemTime(at - MIN);
  wait(MIN);
  wait(1); // the timer set before the jump may land a millisecond early
};
const show = (at: number) => {
  vi.setSystemTime(at);
  const view = render(<WebinarStrip />);
  wait(1);
  return view;
};
const clock = () => screen.getByRole("timer").textContent;

describe("the webinar strip", () => {
  beforeEach(() => vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"] }));
  afterEach(() => {
    vi.useRealTimers();
    delete (window as { __PRERENDER__?: boolean }).__PRERENDER__;
  });

  it("names the nearest webinar, counts to its start and leads to its sign up page", () => {
    const { container } = show(START - (6 * 1440 + 22 * 60 + 14) * MIN);
    expect(container.textContent).toContain(first.when);
    expect(container.textContent).toContain(first.topic);
    expect(clock()).toContain("6 ימים22 שעות14 דקות");
    expect(screen.getByRole("link").getAttribute("href")).toBe(`${first.url}?src=site-top`);
  });

  it("goes down by a minute each minute, says one in the singular, and has no days on the last day", () => {
    show(START - 1501 * MIN);
    expect(clock()).toContain("1 יום1 שעה1 דקה");
    wait(MIN);
    expect(clock()).toContain("1 יום1 שעה0 דקות");
    until(START - 1380 * MIN);
    expect(clock()).toContain("23 שעות0 דקות");
    expect(clock()).not.toContain("ימים");
  });

  it("passes to the next webinar at the start, and leaves after the last one", () => {
    const { container } = show(START - MIN);
    expect(clock()).toContain("0 שעות1 דקה");
    wait(MIN);
    expect(container.textContent).not.toContain(first.topic);
    expect(container.textContent).toContain(second.topic);
    until(Date.parse(second.start));
    expect(container).toBeEmptyDOMElement();
  });

  it("leaves the clock out of the prerendered page", () => {
    (window as { __PRERENDER__?: boolean }).__PRERENDER__ = true;
    vi.setSystemTime(START - MIN);
    render(<WebinarStrip />);
    wait(MIN);
    expect(screen.queryByRole("timer")).toBeNull();
  });

  it("has no accessibility violations", async () => {
    const { container } = show(START - 3000 * MIN);
    vi.useRealTimers();
    expect((await axe(container)).violations).toEqual([]);
  });
});
