import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { axe } from "vitest-axe";
import { MemoryRouter } from "react-router-dom";
import Bidul from "./Bidul";
import { routeExamples, sessionMoments } from "@/lib/clients";

const renderPage = () =>
  render(
    <MemoryRouter>
      <Bidul />
    </MemoryRouter>
  );

/** Any word on payment. The page gives, and says nothing about money. */
const PAY = /תשלום|לשלם|בחינם|חינם|ללא עלות|בלי עלות|מחיר מיוחד|הנחה/;

const ANSWERS = [
  "אני נותנת שירות מקצועי ואישי לעסקים קטנים",
  "לקוחה אחת קיבלה ממני תשובה באותו ערב, עם שלוש חלופות לחוזה",
  "ראיתי שהסעיף על הפיצוי סותר את מה שהיא סיפרה, כי שאלתי פעמיים",
  "היא הייתה חותמת על החוזה בלי לדעת על הסעיף",
];
const SENTENCE = "אני קוראת את החוזה כולו לפני הפגישה הראשונה";

const field = () => screen.getByRole("textbox") as HTMLTextAreaElement;
const write = (text: string) => fireEvent.change(field(), { target: { value: text } });
const next = () => fireEvent.click(screen.getByRole("button", { name: "להמשיך" }));
const chooseFive = () =>
  fireEvent.click(screen.getByRole("button", { name: "לעבור על חמש השאלות" }));
const chooseOne = () =>
  fireEvent.click(screen.getByRole("button", { name: "לענות על שאלה אחת" }));
const CHOOSER = "אפשר להתחיל בשאלה אחת, ואפשר בכל החמש.";
const QUICK = "היא הבינה איך הגעתי לתשובה, ולא רק קיבלה אותה";

function fillAll() {
  for (const answer of ANSWERS) {
    write(answer);
    next();
  }
  write(SENTENCE);
  fireEvent.click(screen.getByRole("button", { name: "להוציא את הדף" }));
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

describe("Bidul, the five-question sheet", () => {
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
    // Same budget as the English twin: three axe passes come close to the
    // default five seconds, and timed out once beside the other files (3.12).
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

  it("shows the session moments word for word, with no name and no link", () => {
    renderPage();
    const heading = screen.getByRole("heading", { level: 2, name: "כך זה נשמע בתוך השיחה." });
    const section = heading.closest("section")!;
    for (const turn of sessionMoments.flat()) {
      expect(section.textContent).toContain(turn.text);
    }
    expect(section.textContent).toContain("לקוח, השם מושחר");
    expect(section.querySelector("a")).toBeNull();
  });

  it("lets the first question be skipped, and stops on an empty answer after it", () => {
    renderPage();
    chooseFive();
    expect(screen.getByText("שאלה 1 מתוך 5")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "לדלג לשאלה הבאה" }));
    expect(screen.getByText("שאלה 2 מתוך 5")).toBeInTheDocument();

    next();
    expect(screen.getByText("כתבו כמה מילים, ואז נמשיך.")).toBeInTheDocument();
    expect(screen.getByText("שאלה 2 מתוך 5")).toBeInTheDocument();
  });

  it("asks about one client and one real thing before any sentence", () => {
    renderPage();
    chooseFive();
    write(ANSWERS[0]);
    next();
    const ask = screen.getByRole("heading", { level: 3 }).textContent!;
    expect(ask).toContain("לקוח אחד ועל דבר אחד");
    expect(ask).not.toContain("משפט");
  });

  it("asks for the sentence last, as the fifth question, with no lead of ours", () => {
    renderPage();
    chooseFive();
    for (const answer of ANSWERS) {
      write(answer);
      next();
    }
    expect(screen.getByText("שאלה 5 מתוך 5")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3 }).textContent).toContain(
      "כאילו אני לקוח שלא מאמין לזה"
    );
    expect(document.body.textContent).not.toContain("בוחרים בי כי");
  });

  it("quotes a general word back while the reader is still writing", () => {
    renderPage();
    chooseFive();
    write(ANSWERS[0]);
    next();
    write("אני פשוט מאוד יסודית");
    expect(screen.getByRole("status").textContent).toContain('כתבתם "יסודית"');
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
    expect(marked).toEqual(["מקצועי", "אישי"]);
  });

  it("says what comes back, and when, right above the one button that sends", () => {
    const { container } = renderPage();
    chooseFive();
    fillAll();

    const erez = container.querySelector(".bd-erez")!;
    const text = erez.textContent!;
    const back = text.indexOf("מה חסר כדי שלקוח יגיד");
    const when = text.search(/עד סוף יום העבודה|ביום העבודה הבא/);
    const button = text.indexOf("לשלוח את הדף לארז בוואטסאפ");
    expect(back).toBeGreaterThan(-1);
    expect(when).toBeGreaterThan(back);
    expect(button).toBeGreaterThan(when);
    // Under the reader's sentence and above the answers, and never on paper.
    const rows = container.querySelector(".bd-rows")!;
    expect(erez.compareDocumentPosition(rows) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(erez).toHaveClass("bd-noprint");
  });

  it("sends the sheet in a chat that opens with the counted line", () => {
    renderPage();
    chooseFive();
    fillAll();

    const link = screen.getByRole("link", { name: /לשלוח את הדף לארז בוואטסאפ/ });
    const url = followed(link);
    expect(url.hostname).toBe("wa.me");
    const text = url.searchParams.get("text")!;
    expect(text.startsWith("היי ארז, הגעתי מהאתר. מילאתי את דף חמש השאלות.")).toBe(true);
    expect(text).toContain(SENTENCE);
    expect(text).toContain(ANSWERS[3]);
    expect(text).not.toContain("בוחרים בי כי");
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toContain("noopener");
  });

  it("lets the reader send the sheet to themselves, not to Erez, to come back to it", () => {
    renderPage();
    chooseFive();
    fillAll();

    expect(document.body.textContent).toContain("המשפט הכי ברור הגיע רק בפגישה השנייה");
    const link = screen.getByRole("link", { name: /לשלוח את הדף לעצמי בוואטסאפ/ });
    const url = followed(link);
    expect(url.hostname).toBe("wa.me");
    expect(url.pathname).toBe("/");
    const text = url.searchParams.get("text")!;
    expect(text).toContain(SENTENCE);
    expect(text).not.toContain("היי ארז");
  });

  it("ends with one question to put to a reader who knows the work", () => {
    renderPage();
    chooseFive();
    fillAll();
    expect(document.body.textContent).toContain(
      "הקריאו אותו לאדם אחד שמכיר את העבודה שלכם, ושאלו אותו מה הוא שמע."
    );
  });

  it("keeps the sheet in this browser, and brings it back on return", () => {
    const first = renderPage();
    chooseFive();
    write(ANSWERS[0]);
    next();
    write(ANSWERS[1]);
    first.unmount();

    renderPage();
    expect(screen.getByText("שאלה 2 מתוך 5")).toBeInTheDocument();
    expect(field().value).toBe(ANSWERS[1]);
    expect(screen.getByText(ANSWERS[0])).toBeInTheDocument();
  });

  it("erases everything only after the reader confirms", () => {
    renderPage();
    chooseFive();
    write(ANSWERS[0]);
    next();

    fireEvent.click(screen.getByRole("button", { name: "למחוק הכול ולהתחיל מחדש" }));
    expect(screen.queryByText(ANSWERS[0])).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "כן, למחוק" }));

    expect(screen.queryByText(ANSWERS[0])).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: CHOOSER })).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).toBeNull();
    chooseFive();
    expect(screen.getByText("שאלה 1 מתוך 5")).toBeInTheDocument();
    expect(field().value).toBe("");
  });

  it("lets the reader reopen a finished sheet and change an answer", () => {
    renderPage();
    chooseFive();
    fillAll();
    fireEvent.click(screen.getByRole("button", { name: "לערוך תשובות" }));
    expect(field().value).toBe(SENTENCE);

    fireEvent.click(
      screen.getByRole("button", { name: /לערוך\s*, מה היה שונה אצל איש מקצוע אחר/ })
    );
    expect(field().value).toBe(ANSWERS[3]);
  });

  it("opens on the two ways, each with a real answer word for word, and nothing to type yet", () => {
    renderPage();
    const heading = screen.getByRole("heading", { level: 2, name: CHOOSER });
    const section = heading.closest("section")!;
    expect(screen.queryByRole("textbox")).toBeNull();
    for (const turn of [...routeExamples.one, ...routeExamples.five]) {
      expect(section.textContent).toContain(turn.text);
    }
    expect(section.textContent).toContain("לקוח, השם מושחר");
    expect(section.textContent).toContain("כעשר דקות");
    expect(section.querySelector("a")).toBeNull();
    expect(section.textContent).not.toMatch(PAY);
  });

  it("on the short way, asks the one question and hands back a sheet of one answer", () => {
    const { container } = renderPage();
    chooseOne();
    expect(screen.getByRole("heading", { level: 3 }).textContent).toContain(
      "אם איש מקצוע אחר היה מטפל באותו לקוח"
    );

    fireEvent.click(screen.getByRole("button", { name: "להוציא את הדף" }));
    expect(screen.getByText("כתבו כמה מילים, ואז נמשיך.")).toBeInTheDocument();

    write(QUICK);
    fireEvent.click(screen.getByRole("button", { name: "להוציא את הדף" }));
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(container.textContent).toContain(QUICK);
    expect(container.textContent).not.toMatch(PAY);

    const toErez = followed(
      screen.getByRole("link", { name: /לשלוח את הדף לארז בוואטסאפ/ })
    ).searchParams.get("text")!;
    expect(toErez.startsWith("היי ארז, הגעתי מהאתר. מילאתי את דף חמש השאלות.")).toBe(true);
    expect(toErez).toContain(QUICK);

    const toSelf = followed(
      screen.getByRole("link", { name: /לשלוח את הדף לעצמי בוואטסאפ/ })
    ).searchParams.get("text")!;
    expect(toSelf).toContain(QUICK);
    expect(toSelf).not.toContain("היי ארז");
  });

  it("carries the short answer into the fourth of the five questions", () => {
    renderPage();
    chooseOne();
    write(QUICK);
    fireEvent.click(screen.getByRole("button", { name: "להוציא את הדף" }));
    fireEvent.click(screen.getByRole("button", { name: "להמשיך לחמש השאלות" }));

    expect(screen.getByText("שאלה 1 מתוך 5")).toBeInTheDocument();
    for (const answer of ANSWERS.slice(0, 3)) {
      write(answer);
      next();
    }
    // The fourth already holds the short answer, so the sheet moves on to the
    // sentence, with that answer kept in its row.
    expect(screen.getByText("שאלה 5 מתוך 5")).toBeInTheDocument();
    expect(screen.getByText(QUICK)).toBeInTheDocument();
  });

  it("goes back to the choice while nothing is written yet", () => {
    renderPage();
    chooseOne();
    fireEvent.click(screen.getByRole("button", { name: "לחזור לבחירה" }));
    expect(screen.getByRole("heading", { level: 2, name: CHOOSER })).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).toBeNull();
  });
});

describe("Bidul, what is written stays out of analytics", () => {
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
    fireEvent.click(screen.getByRole("button", { name: "להוציא את הדף" }));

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

    const sent = JSON.stringify([
      (window.gtag as ReturnType<typeof vi.fn>).mock.calls,
      (window.clarity as ReturnType<typeof vi.fn>).mock.calls,
      window.dataLayer,
    ]);
    expect((window.gtag as ReturnType<typeof vi.fn>).mock.calls.length).toBeGreaterThan(0);
    expect(sent).not.toContain(SYN);
    expect(window.location.href).not.toContain(SYN);
    expect(document.title).not.toContain(SYN);

    // Session recording sees the DOM: anything holding the answers sits in a masked region.
    const holders = Array.from(document.body.querySelectorAll("*")).filter((el) =>
      Array.from(el.childNodes).some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.includes(SYN)) ||
      Array.from(el.attributes).some((attr) => attr.value.includes(SYN))
    );
    expect(holders.length).toBeGreaterThan(0);
    expect(holders.filter((el) => !el.closest('[data-clarity-mask="true"]')).map((el) => el.tagName)).toEqual([]);
  });
});
