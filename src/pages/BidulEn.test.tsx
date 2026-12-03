import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { axe } from "vitest-axe";
import { MemoryRouter } from "react-router-dom";
import BidulEn from "./BidulEn";
import Bidul from "./Bidul";
import { routeExamplesEn, sessionMomentsEn } from "@/data/en/bidul";

/**
 * /en/bidul (3.12), the five-question sheet in English. The same tests as
 * Bidul.test.tsx, in English, so the English page does what the Hebrew one
 * does: the two ways, each question, the general word quoted back, the
 * sentence last, the sheet kept and restored, copied, sent to Erez or to
 * oneself, and the answers kept out of analytics. Plus what only a second
 * language needs: its own storage key, its own first line in the chat, no
 * Hebrew on the page, and the language link to the same page.
 */
const renderPage = () =>
  render(
    <MemoryRouter>
      <BidulEn />
    </MemoryRouter>
  );

/** Any word on payment. The page gives, and says nothing about money. */
const PAY = /\bfree\b|no cost|no charge|free of charge|complimentary|discount|special (price|offer)|\bpay(ment|ing)?\b/i;

const OPENER = "Hi Erez, I found your site. I filled in the five questions page.";

const ANSWERS = [
  "I give a professional and personal service to small businesses",
  "One client got my answer the same evening, with three options for the contract",
  "I saw that the clause on compensation contradicted what she told me, because I asked twice",
  "She would have signed the contract without knowing about the clause",
];
const SENTENCE = "I read the whole contract before the first meeting";

const field = () => screen.getByRole("textbox") as HTMLTextAreaElement;
const write = (text: string) => fireEvent.change(field(), { target: { value: text } });
const next = () => fireEvent.click(screen.getByRole("button", { name: "Continue" }));
const getSheet = () => fireEvent.click(screen.getByRole("button", { name: "Get the sheet" }));
const chooseFive = () =>
  fireEvent.click(screen.getByRole("button", { name: "Go through the five questions" }));
const chooseOne = () =>
  fireEvent.click(screen.getByRole("button", { name: "Answer one question" }));
const CHOOSER = "You can start with one question, or with all five.";
const QUICK = "She understood how I reached the answer, and did not only get it";

function fillAll() {
  for (const answer of ANSWERS) {
    write(answer);
    next();
  }
  write(SENTENCE);
  getSheet();
}

/**
 * The address the browser follows when the reader taps a chat link. The page
 * holds the bare address; the answers are written in only for the length of
 * the click, so it is read straight after the click.
 */
function followed(link: HTMLElement) {
  expect(new URL(link.getAttribute("href")!).search).toBe("");
  const stay = (e: Event) => e.preventDefault();
  window.addEventListener("click", stay, true);
  fireEvent.click(link);
  window.removeEventListener("click", stay, true);
  return new URL(link.getAttribute("href")!);
}

/** Visible text in Hebrew letters, outside an element marked lang="he". */
function hebrewOutsideLangHe(root: HTMLElement): string[] {
  const found: string[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = n.textContent ?? "";
    if (/[֐-׿]/.test(text) && !n.parentElement?.closest('[lang="he"]')) found.push(text);
  }
  return found;
}

describe("BidulEn, the five-question sheet in English", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("has no detectable a11y violations, empty and finished", async () => {
    const { container } = renderPage();
    expect(await axe(container)).toHaveNoViolations();
    chooseFive();
    expect(await axe(container)).toHaveNoViolations();
    fillAll();
    expect(await axe(container)).toHaveNoViolations();
    // Three axe passes over the whole page take about four seconds alone,
    // close to the default five, and longer beside other files.
  }, 20000);

  it("exposes exactly one h1", () => {
    const { container } = renderPage();
    expect(container.querySelectorAll("h1").length).toBe(1);
  });

  it("says nothing about payment, before or after the sheet is done", () => {
    const { container } = renderPage();
    expect(container.textContent).not.toMatch(PAY);
    chooseFive();
    fillAll();
    expect(container.textContent).not.toMatch(PAY);
  });

  it("has no Hebrew on the page except the link back to Hebrew", () => {
    const { container } = renderPage();
    expect(hebrewOutsideLangHe(container)).toEqual([]);
    chooseFive();
    fillAll();
    expect(hebrewOutsideLangHe(container)).toEqual([]);
  });

  it("sets the document to English, left to right, with hreflang to both versions", () => {
    renderPage();
    expect(document.documentElement.lang).toBe("en");
    expect(document.documentElement.dir).toBe("ltr");
    const alt = (h: string) =>
      document.head.querySelector(`link[rel="alternate"][hreflang="${h}"]`)?.getAttribute("href");
    expect(alt("he")).toBe("https://corsys.co.il/bidul/");
    expect(alt("en")).toBe("https://corsys.co.il/en/bidul/");
    expect(alt("x-default")).toBe("https://corsys.co.il/bidul/");
  });

  it("links to the same sheet in Hebrew, and the Hebrew sheet links here", () => {
    const en = renderPage();
    const toHe = Array.from(en.container.querySelectorAll('a[lang="he"]')).map((a) => a.getAttribute("href"));
    expect(toHe.length).toBeGreaterThan(0);
    for (const href of toHe) expect(href).toBe("/bidul/");
    en.unmount();

    const he = render(
      <MemoryRouter>
        <Bidul />
      </MemoryRouter>
    );
    const toEn = Array.from(he.container.querySelectorAll('a[lang="en"]')).map((a) => a.getAttribute("href"));
    expect(toEn.length).toBeGreaterThan(0);
    for (const href of toEn) expect(href).toBe("/en/bidul/");
  });

  it("shows the session moments translated and marked so, with no name and no link", () => {
    renderPage();
    const heading = screen.getByRole("heading", { level: 2, name: "This is how it sounds inside a session." });
    const section = heading.closest("section")!;
    for (const turn of sessionMomentsEn.flat()) {
      expect(section.textContent).toContain(turn.text);
    }
    expect(section.textContent).toContain("Client, name blacked out");
    expect(section.textContent).toContain("Translated from Hebrew.");
    expect(section.querySelector("a")).toBeNull();
  });

  it("lets the first question be skipped, and stops on an empty answer after it", () => {
    renderPage();
    chooseFive();
    expect(screen.getByText("Question 1 of 5")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Skip to the next question" }));
    expect(screen.getByText("Question 2 of 5")).toBeInTheDocument();

    next();
    expect(screen.getByText("Write a few words, and then we'll go on.")).toBeInTheDocument();
    expect(screen.getByText("Question 2 of 5")).toBeInTheDocument();
  });

  it("asks about one client and one real thing before any sentence", () => {
    renderPage();
    chooseFive();
    write(ANSWERS[0]);
    next();
    const ask = screen.getByRole("heading", { level: 3 }).textContent!;
    expect(ask).toContain("one client and one thing");
    expect(ask).not.toContain("sentence");
  });

  it("asks for the sentence last, as the fifth question, with no lead of ours", () => {
    renderPage();
    chooseFive();
    for (const answer of ANSWERS) {
      write(answer);
      next();
    }
    expect(screen.getByText("Question 5 of 5")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3 }).textContent).toContain(
      "as if I were a client who doesn't believe it"
    );
    expect(document.body.textContent).not.toMatch(/choose me because/i);
  });

  it("quotes a general word back while the reader is still writing", () => {
    renderPage();
    chooseFive();
    write(ANSWERS[0]);
    next();
    write("I am just very thorough");
    expect(screen.getByRole("status").textContent).toContain('You wrote "thorough"');
  });

  it("does not stop on a verb that only looks like a general word", () => {
    renderPage();
    chooseFive();
    write(ANSWERS[0]);
    next();
    write("I tailored the offer to her budget");
    expect(screen.getByRole("status").textContent).not.toContain("You wrote");
  });

  it("hands back the reader's own words, with the general ones marked", () => {
    const { container } = renderPage();
    chooseFive();
    fillAll();

    const title = screen.getByRole("heading", { level: 2, name: new RegExp(SENTENCE) });
    expect(title.textContent).toBe(`${SENTENCE}.`);
    for (const answer of ANSWERS) {
      expect(container.textContent).toContain(answer);
    }
    const marked = [...container.querySelectorAll("mark")].map((m) => m.textContent);
    expect(marked).toEqual(["professional", "personal service"]);
  });

  it("sends the sheet in a chat that opens with the English first line", () => {
    renderPage();
    chooseFive();
    fillAll();

    const link = screen.getByRole("link", { name: /Send the sheet to Erez on WhatsApp/ });
    const url = followed(link);
    expect(url.hostname).toBe("wa.me");
    const text = url.searchParams.get("text")!;
    expect(text.startsWith(OPENER)).toBe(true);
    expect(text).toContain(SENTENCE);
    expect(text).toContain(ANSWERS[3]);
    expect(text).toContain("What would be different with another professional");
    expect(text).not.toMatch(/[֐-׿]/);
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toContain("noopener");
  });

  it("lets the reader send the sheet to themselves, not to Erez, to come back to it", () => {
    renderPage();
    chooseFive();
    fillAll();

    expect(document.body.textContent).toContain("the clearest sentence came only in the second session");
    const link = screen.getByRole("link", { name: /Send the sheet to myself on WhatsApp/ });
    const url = followed(link);
    expect(url.hostname).toBe("wa.me");
    expect(url.pathname).toBe("/");
    const text = url.searchParams.get("text")!;
    expect(text).toContain(SENTENCE);
    expect(text).not.toContain("Hi Erez");
  });

  it("ends with one question to put to a reader who knows the work", () => {
    renderPage();
    chooseFive();
    fillAll();
    expect(document.body.textContent).toContain(
      "read it aloud to one person who knows your work, and ask them what they heard."
    );
  });

  it("keeps the sheet in this browser under its own key, and brings it back on return", () => {
    const first = renderPage();
    chooseFive();
    write(ANSWERS[0]);
    next();
    write(ANSWERS[1]);
    first.unmount();

    expect(window.localStorage.getItem("cor.bidul.en.v1")).not.toBeNull();
    expect(window.localStorage.getItem("cor.bidul.v2")).toBeNull();

    renderPage();
    expect(screen.getByText("Question 2 of 5")).toBeInTheDocument();
    expect(field().value).toBe(ANSWERS[1]);
    expect(screen.getByText(ANSWERS[0])).toBeInTheDocument();
  });

  it("erases everything only after the reader confirms", () => {
    renderPage();
    chooseFive();
    write(ANSWERS[0]);
    next();

    fireEvent.click(screen.getByRole("button", { name: "Erase everything and start over" }));
    expect(screen.queryByText(ANSWERS[0])).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Yes, erase" }));

    expect(screen.queryByText(ANSWERS[0])).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: CHOOSER })).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).toBeNull();
    chooseFive();
    expect(screen.getByText("Question 1 of 5")).toBeInTheDocument();
    expect(field().value).toBe("");
  });

  it("lets the reader reopen a finished sheet and change an answer", () => {
    renderPage();
    chooseFive();
    fillAll();
    fireEvent.click(screen.getByRole("button", { name: "Edit answers" }));
    expect(field().value).toBe(SENTENCE);

    fireEvent.click(
      screen.getByRole("button", { name: /Edit\s*, What would be different with another professional/ })
    );
    expect(field().value).toBe(ANSWERS[3]);
  });

  it("opens on the two ways, each with a real answer translated and marked so, and nothing to type yet", () => {
    renderPage();
    const heading = screen.getByRole("heading", { level: 2, name: CHOOSER });
    const section = heading.closest("section")!;
    expect(screen.queryByRole("textbox")).toBeNull();
    for (const turn of [...routeExamplesEn.one, ...routeExamplesEn.five]) {
      expect(section.textContent).toContain(turn.text);
    }
    expect(section.textContent).toContain("Client, name blacked out");
    expect(section.textContent).toContain("Translated from Hebrew.");
    expect(section.textContent).toContain("About ten minutes");
    expect(section.querySelector("a")).toBeNull();
    expect(section.textContent).not.toMatch(PAY);
  });

  it("on the short way, asks the one question and hands back a sheet of one answer", () => {
    const { container } = renderPage();
    chooseOne();
    expect(screen.getByRole("heading", { level: 3 }).textContent).toContain(
      "If another professional had handled the same client"
    );

    getSheet();
    expect(screen.getByText("Write a few words, and then we'll go on.")).toBeInTheDocument();

    write(QUICK);
    getSheet();
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(container.textContent).toContain(QUICK);
    expect(container.textContent).not.toMatch(PAY);

    const toErez = followed(
      screen.getByRole("link", { name: /Send the sheet to Erez on WhatsApp/ })
    ).searchParams.get("text")!;
    expect(toErez.startsWith(OPENER)).toBe(true);
    expect(toErez).toContain(QUICK);

    const toSelf = followed(
      screen.getByRole("link", { name: /Send the sheet to myself on WhatsApp/ })
    ).searchParams.get("text")!;
    expect(toSelf).toContain(QUICK);
    expect(toSelf).not.toContain("Hi Erez");
  });

  it("carries the short answer into the fourth of the five questions", () => {
    renderPage();
    chooseOne();
    write(QUICK);
    getSheet();
    fireEvent.click(screen.getByRole("button", { name: "Go on to the five questions" }));

    expect(screen.getByText("Question 1 of 5")).toBeInTheDocument();
    for (const answer of ANSWERS.slice(0, 3)) {
      write(answer);
      next();
    }
    // The fourth already holds the short answer, so the sheet moves on to the
    // sentence, with that answer kept in its row.
    expect(screen.getByText("Question 5 of 5")).toBeInTheDocument();
    expect(screen.getByText(QUICK)).toBeInTheDocument();
  });

  it("goes back to the choice while nothing is written yet", () => {
    renderPage();
    chooseOne();
    fireEvent.click(screen.getByRole("button", { name: "Back to the choice" }));
    expect(screen.getByRole("heading", { level: 2, name: CHOOSER })).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).toBeNull();
  });
});

describe("BidulEn, what is written stays out of analytics", () => {
  /** A made-up answer, so the test never carries anyone's words. */
  const SYN = "ZQXSYNTH7731";
  const seen: string[] = [];
  const seenFirst: string[] = [];
  const hrefOf = (e: Event) => (e.target as Element | null)?.closest?.("a")?.getAttribute("href");
  const recordLink = (e: Event) => {
    const href = hrefOf(e);
    if (href != null) seen.push(href);
  };
  const recordFirst = (e: Event) => {
    const href = hrefOf(e);
    if (href != null) seenFirst.push(href);
  };
  // jsdom cannot open a new tab; stop the default so it does not try.
  const noNavigation = (e: Event) => e.preventDefault();

  beforeEach(() => {
    window.localStorage.clear();
    seen.length = 0;
    seenFirst.length = 0;
    window.gtag = vi.fn();
    window.clarity = vi.fn();
    window.dataLayer = [];
    window.addEventListener("click", noNavigation, true);
    // The same hook GA4 uses for outbound clicks: document, bubble phase.
    document.addEventListener("click", recordLink);
    document.addEventListener("auxclick", recordLink);
    // The hook Clarity uses to record every click and its link: document,
    // capture phase, before any handler on the page runs.
    document.addEventListener("click", recordFirst, true);
    document.addEventListener("contextmenu", recordFirst, true);
  });

  afterEach(() => {
    window.removeEventListener("click", noNavigation, true);
    document.removeEventListener("click", recordLink);
    document.removeEventListener("auxclick", recordLink);
    document.removeEventListener("click", recordFirst, true);
    document.removeEventListener("contextmenu", recordFirst, true);
    delete window.gtag;
    delete window.clarity;
    delete window.dataLayer;
  });

  it("keeps the answers from click recorders before and after the page, events, the address, the title, and unmasked DOM", async () => {
    const { container } = renderPage();
    chooseFive();
    ANSWERS.forEach((answer, i) => {
      write(`${answer} ${SYN}${i}`);
      next();
    });
    write(`${SENTENCE} ${SYN}s`);
    getSheet();

    // At rest no address on the page carries the answers.
    const atRest = () => container.querySelectorAll(`a[href*="${SYN}"]`).length;
    expect(atRest()).toBe(0);

    const followedTo: string[] = [];
    const menuTo: string[] = [];
    const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
    for (const a of Array.from(container.querySelectorAll("a"))) {
      // A right click, in the order Chrome fires it on Windows.
      fireEvent(a, new MouseEvent("auxclick", { bubbles: true, button: 2 }));
      fireEvent.contextMenu(a, { button: 2 });
      menuTo.push(a.getAttribute("href") ?? "");
      await tick();
      fireEvent.click(a);
      followedTo.push(a.getAttribute("href") ?? "");
      await tick();
      fireEvent(a, new MouseEvent("auxclick", { bubbles: true, button: 1 }));
      await tick();
    }
    // The reader's own send still carries the sheet: that is the point of it.
    expect(followedTo.filter((href) => href.includes(SYN)).length).toBeGreaterThanOrEqual(2);
    // So do "copy link" and "open in new tab" from the menu.
    expect(menuTo.filter((href) => href.includes(SYN)).length).toBeGreaterThanOrEqual(2);
    // Neither the listener that runs before the page (Clarity) nor the one after it (GA4) saw them.
    expect(seenFirst.length).toBeGreaterThan(0);
    expect(seenFirst.filter((href) => href.includes(SYN))).toEqual([]);
    expect(seen.length).toBeGreaterThan(0);
    expect(seen.filter((href) => href.includes(SYN))).toEqual([]);
    // And once the click is over, the answers are out of the address again.
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(atRest()).toBe(0);

    const gtagCalls = (window.gtag as ReturnType<typeof vi.fn>).mock.calls;
    const sent = JSON.stringify([
      gtagCalls,
      (window.clarity as ReturnType<typeof vi.fn>).mock.calls,
      window.dataLayer,
    ]);
    expect(gtagCalls.length).toBeGreaterThan(0);
    expect(sent).not.toContain(SYN);
    expect(window.location.href).not.toContain(SYN);
    expect(document.title).not.toContain(SYN);

    // The English sheet's events are told apart from the Hebrew ones by name,
    // and carry step numbers, never words.
    const names = gtagCalls.filter((c) => c[0] === "event").map((c) => String(c[1]));
    const sheetEvents = names.filter((n) => n.startsWith("bidul"));
    expect(sheetEvents.length).toBeGreaterThan(0);
    for (const n of sheetEvents) expect(n.startsWith("bidul_en_")).toBe(true);

    // Session recording sees the DOM: anything holding the answers sits in a masked region.
    const holders = Array.from(document.body.querySelectorAll("*")).filter((el) =>
      Array.from(el.childNodes).some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.includes(SYN)) ||
      Array.from(el.attributes).some((attr) => attr.value.includes(SYN))
    );
    expect(holders.length).toBeGreaterThan(0);
    expect(holders.filter((el) => !el.closest('[data-clarity-mask="true"]')).map((el) => el.tagName)).toEqual([]);
  });
});
