import { LINKEDIN_NEWSLETTER_URL, LINKEDIN_URL } from "./contact";
import { afterEach, describe, expect, it, vi } from "vitest";

/**
 * The counter runs for every visitor without asking, so the two cases where it
 * must not load anything are the ones worth pinning: no site code, and the
 * prerender build (which would count the build machine as a visitor).
 */
const scripts = () => document.head.querySelectorAll('script[src*="gc.zgo.at"]');

// The events module of the counter now loaded (one per module reset), so a test
// can stop its listeners before the next one starts its own.
let current: { stop: () => void } | null = null;

async function freshCounter(code: string) {
  current?.stop();
  vi.resetModules();
  vi.stubEnv("VITE_GOATCOUNTER_CODE", code);
  const mod = await import("./counter");
  current = await import("./visitEvents");
  return mod;
}

const flush = async () => {
  await vi.dynamicImportSettled();
  for (let i = 0; i < 6; i++) await Promise.resolve();
};

afterEach(() => {
  current?.stop();
  vi.unstubAllEnvs();
  scripts().forEach((s) => s.remove());
  delete (window as { __PRERENDER__?: boolean }).__PRERENDER__;
  delete window.goatcounter;
});

describe("cookieless counter", () => {
  it("loads nothing in a browser driven by a script, so our own checks are not visits", async () => {
    // 4.12: screenshots of the live site scrolled the whole page and reached
    // the calendar, and counted as a reader doing both.
    // jsdom has no navigator.webdriver, so the test gives it one and takes it away.
    Object.defineProperty(window.navigator, "webdriver", { value: true, configurable: true });
    try {
      const { countPage } = await freshCounter("example");
      countPage();
      await flush();
      expect(scripts().length).toBe(0);
    } finally {
      delete (window.navigator as { webdriver?: boolean }).webdriver;
    }
  });

  it("loads nothing when the site code is set to empty", async () => {
    const { countPage } = await freshCounter("");
    countPage();
    expect(scripts().length).toBe(0);
  });

  it("loads nothing in the prerender build", async () => {
    (window as { __PRERENDER__?: boolean }).__PRERENDER__ = true;
    const { countPage } = await freshCounter("example");
    countPage();
    expect(scripts().length).toBe(0);
  });

  it("loads the script once, pointed at the site's own count address, and leaves counting to the app", async () => {
    const { countPage } = await freshCounter("example");
    countPage();
    countPage();
    const found = scripts();
    expect(found.length).toBe(1);
    expect((found[0] as HTMLScriptElement).dataset.goatcounter).toBe(
      "https://example.goatcounter.com/count"
    );
    expect(window.goatcounter?.no_onload).toBe(true);
  });

  it("counts the page now on screen, not the one the canonical link still names, and credits the previous page as referrer", async () => {
    vi.useFakeTimers();
    const link = document.createElement("link");
    link.rel = "canonical";
    link.href = `${window.location.origin}/`;
    document.head.appendChild(link);
    try {
      const { countPage } = await freshCounter("example");
      const count = vi.fn();

      countPage(); // first page: "/"
      window.goatcounter!.count = count;
      (scripts()[0] as HTMLScriptElement).dispatchEvent(new Event("load"));
      await vi.dynamicImportSettled(); // the visit's events load beside the first page
      await vi.advanceTimersByTimeAsync(0);
      expect(count).toHaveBeenLastCalledWith({ path: "/" });

      // An in-app move to a lazily loaded page: the link names "/" for a while.
      window.history.pushState({}, "", "/about");
      countPage();
      await vi.advanceTimersByTimeAsync(300);
      expect(count).toHaveBeenCalledTimes(1); // still waiting for the page to set its link
      link.href = `${window.location.origin}/about`;
      await vi.advanceTimersByTimeAsync(200);
      expect(count).toHaveBeenCalledTimes(2);
      expect(count).toHaveBeenLastCalledWith({ path: "/about", referrer: `${window.location.origin}/` });
    } finally {
      link.remove();
      window.history.pushState({}, "", "/");
      vi.useRealTimers();
    }
  });
});

/**
 * What a visit did (29.11): time on screen, depth, the booking block, and the
 * clicks that are an inquiry, each once per page, for every visitor.
 */
describe("cookieless events", () => {
  async function started() {
    const mod = await freshCounter("example");
    const count = vi.fn();
    mod.countPage();
    window.goatcounter!.count = count;
    (scripts()[0] as HTMLScriptElement).dispatchEvent(new Event("load"));
    await flush();
    count.mockClear();
    return { ...mod, count };
  }
  const events = (count: ReturnType<typeof vi.fn>) =>
    count.mock.calls.map((c) => c[0]).filter((v) => v?.event).map((v) => v.path);

  it("counts a chat with Erez, a share, the calendar and the newsletter apart, once each per page", async () => {
    const { count } = await started();
    const links = [
      "https://wa.me/972500000000?text=hi",
      "https://wa.me/?text=hi",
      "https://calendly.com/x/y",
      LINKEDIN_NEWSLETTER_URL,
      LINKEDIN_URL, // the profile is not counted here
    ].map(
      (href) => {
        const a = document.createElement("a");
        a.href = href;
        a.innerHTML = "<span>go</span>";
        a.addEventListener("click", (e) => e.preventDefault());
        document.body.appendChild(a);
        return a;
      }
    );
    try {
      links.forEach((a) => a.querySelector("span")!.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true })));
      links[0].dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
      await flush();
      expect(events(count)).toEqual(["whatsapp:/", "whatsapp-share:/", "calendar:/", "newsletter:/"]);
      expect(count).toHaveBeenCalledWith({ event: true, path: "whatsapp:/", title: "whatsapp" });
    } finally {
      links.forEach((a) => a.remove());
    }
  });

  it("counts a booking and a sent form from analytics, and drops every other analytics name", async () => {
    const { count, countStep } = await started();
    countStep("booking_scheduled");
    countStep("form_submit");
    countStep("journey_capture");
    countStep("toString");
    await flush();
    expect(events(count)).toEqual(["booked:/", "form-sent:/"]);
  });

  it("counts the calendar opened on the page under the calendar's name, once", async () => {
    const { count, countStep } = await started();
    countStep("calendar_open");
    countStep("calendar_open");
    await flush();
    expect(events(count)).toEqual(["calendar:/"]);
  });

  it("counts a finished sheet once, and the one-question sheet apart from it", async () => {
    const { count, countStep } = await started();
    countStep("bidul_complete");
    countStep("bidul_complete");
    countStep("bidul_one_complete");
    await flush();
    expect(events(count)).toEqual(["bidul-done:/", "bidul-one-done:/"]);
  });

  it("counts a click to the five questions, and not to other pages", async () => {
    const { count } = await started();
    const links = ["/bidul", "/bidul-old", "/protocol", "/en/bidul/", "/en/bidul-old"].map((href) => {
      const a = document.createElement("a");
      a.setAttribute("href", href);
      a.addEventListener("click", (e) => e.preventDefault());
      document.body.appendChild(a);
      return a;
    });
    try {
      links.forEach((a) => a.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true })));
      await flush();
      // The English sheet (3.12) is counted under its own name.
      expect(events(count)).toEqual(["bidul:/", "bidul-en:/"]);
    } finally {
      links.forEach((a) => a.remove());
    }
  });

  it("counts only the seconds the page is on screen", async () => {
    vi.useFakeTimers();
    const vis = vi.spyOn(document, "visibilityState", "get").mockReturnValue("hidden");
    try {
      const { count } = await started();
      await vi.advanceTimersByTimeAsync(20_000);
      expect(events(count)).toEqual([]);
      vis.mockReturnValue("visible");
      await vi.advanceTimersByTimeAsync(5_000);
      expect(events(count)).toEqual(["time-5s:/"]);
      await vi.advanceTimersByTimeAsync(10_000);
      expect(events(count)).toEqual(["time-5s:/", "time-15s:/"]);
      await vi.advanceTimersByTimeAsync(45_000);
      expect(events(count)).toEqual(["time-5s:/", "time-15s:/", "time-60s:/"]);
    } finally {
      vis.mockRestore();
      vi.useRealTimers();
    }
  });

  it("counts the first move past the first screen, the depth passed and the booking block coming into view", async () => {
    const { count } = await started();
    const raf = vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      cb(0);
      return 0;
    });
    const height = vi.spyOn(document.documentElement, "scrollHeight", "get").mockReturnValue(2000);
    const book = document.createElement("section");
    book.id = "book";
    document.body.appendChild(book);
    let top = 3000;
    vi.spyOn(book, "getBoundingClientRect").mockImplementation(() => ({ top }) as DOMRect);
    try {
      window.scrollY = 0;
      window.innerHeight = 1000;
      window.dispatchEvent(new Event("scroll"));
      await flush();
      expect(events(count)).toEqual(["scroll-50:/"]);
      window.scrollY = 200; // a nudge, less than a quarter of the screen
      window.dispatchEvent(new Event("scroll"));
      await flush();
      expect(events(count)).toEqual(["scroll-50:/"]);
      window.scrollY = 900;
      top = 500;
      window.dispatchEvent(new Event("scroll"));
      await flush();
      expect(events(count)).toEqual(["scroll-50:/", "scrolled:/", "scroll-90:/", "book-seen:/"]);
    } finally {
      book.remove();
      raf.mockRestore();
      height.mockRestore();
    }
  });

  it("leaves a browser marked with #not-me out, and #count-me brings it back", async () => {
    const alert = vi.spyOn(window, "alert").mockImplementation(() => {});
    try {
      window.history.pushState({}, "", "/#not-me");
      const { countPage } = await freshCounter("example");
      countPage();
      await flush();
      expect(window.localStorage.getItem("skipgc")).toBe("t");
      expect(window.location.hash).toBe("");
      expect(alert).toHaveBeenCalledTimes(1);
      window.history.pushState({}, "", "/#not-me");
      countPage();
      await flush();
      expect(window.localStorage.getItem("skipgc")).toBe("t"); // a second open does not flip it back
      window.history.pushState({}, "", "/#count-me");
      countPage();
      await flush();
      expect(window.localStorage.getItem("skipgc")).toBeNull();
    } finally {
      alert.mockRestore();
      window.localStorage.removeItem("skipgc");
      window.history.pushState({}, "", "/");
    }
  });
});
