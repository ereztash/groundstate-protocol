/*
 * What a visit did, counted for every visitor the same way, without a cookie.
 * Started by lib/counter.ts, in the counter's own chunk, which loads after the
 * page (the initial payload sat at its ceiling on 29.11).
 *
 * Why (29.11.2026): the time on a page, the scroll depth and the clicks came
 * only from Clarity, which loads after "אישור" and keeps three days. On the
 * phone the banner comes up only after a scroll, so the people it measured were
 * the ones who had already scrolled. Its first reading on the home page, phone,
 * 27-29.11: 12 visits, average scroll 47%, and the calendar sits near 80% down.
 * Whether most phone visitors never reach the calendar is the question these
 * events answer, for everyone.
 *
 * Two more (1.12.2026): 82 of 99 visits to the home page left before 15
 * seconds, and Clarity cannot say why, because a first visit is recorded only
 * after the banner, which comes up only after a scroll. time-5s and scrolled
 * split those visits into the ones gone before the page could be read and the
 * ones that read the first screen and left without moving on.
 *
 * Each event is a fixed name and the page it happened on, "name:/path", once
 * per page in a visit. GoatCounter keeps no identity, so "how many visitors
 * did X" is the number it reports for that event, read beside the page's own
 * count. The referrer is left to the script, which sends the page's
 * document.referrer: in this single-page app that stays the outside site the
 * visit came from, so an event can be read by source.
 */

type Send = (vars: Record<string, unknown>) => void;

const STAY = [5, 15, 60] as const; // seconds the page was on screen
const DEPTH = [50, 90] as const; // percent of the page passed
const CLICKS: ReadonlyArray<[RegExp, string]> = [
  [/^https?:\/\/(wa\.me|api\.whatsapp\.com)\/\d/i, "whatsapp"], // a chat with Erez
  [/^https?:\/\/(wa\.me|api\.whatsapp\.com)\//i, "whatsapp-share"], // sent on to someone else
  [/^https?:\/\/calendly\.com\//i, "calendar"],
  [/^\/bidul\/prompt(?:[/?#]|$)/, "bidul-prompt"], // the questions as a text for a chat (31.12); before the page itself
  [/^\/bidul(?:[/?#]|$)/, "bidul"], // the five questions, from any page (30.11)
  [/^\/en\/bidul\/prompt(?:[/?#]|$)/, "bidul-prompt-en"], // the text for a chat in English (31.12); before its page
  [/^\/en\/bidul(?:[/?#]|$)/, "bidul-en"], // the same in English (3.12), counted apart
  [/^https:\/\/www\.linkedin\.com\/newsletters\//i, "newsletter"], // the weekly question on LinkedIn (28.12)
  [/^https:\/\/maapes-events\.vercel\.app\/.*[?&]src=site-top\b/i, "webinar-top"], // from the strip under the header (29.12)
  [/^https:\/\/maapes-events\.vercel\.app\//i, "webinar"], // to the webinar's sign up page (29.12)
  [/^tel:/i, "phone"],
  [/^mailto:/i, "mail"],
];

let send: Send = () => {};
const sent = new Set<string>();

/**
 * The analytics events counted for everyone, by the name they are counted
 * under: the two inquiry steps, and the calendar opened on the page (30.11).
 * That one goes under the same name as a click on a calendar link, since the
 * calendar's button is such a link, so a visitor who opens it counts once.
 */
const STEPS: Record<string, string> = {
  booking_scheduled: "booked",
  form_submit: "form-sent",
  calendar_open: "calendar",
  weekly_signup: "weekly", // the weekly question, from the footer (23.12)
  bidul_complete: "bidul-done", // the five questions finished: who sees the send step (23.12)
  bidul_one_complete: "bidul-one-done", // the one-question sheet finished (23.12)
  bidul_home_answer: "bidul-home", // the first question answered on the home page itself (30.12)
  bidul_prompt_copy: "bidul-prompt-copy", // the questions copied as a text for a chat (31.12)
  bidul_prompt_en_copy: "bidul-prompt-copy-en", // the English text copied; apart, so the Hebrew count stays its own
  bidul_en_complete: "bidul-done", // the same in English; the page tells them apart
  bidul_en_one_complete: "bidul-one-done",
  quote_start: "quote-start", // the quote on the example page: a first blank written (31.12)
  quote_copy: "quote-copy", // copied with something written in it
  quote_copy_blank: "quote-copy-blank", // copied as the blank template, as before the fields
};

/** Counts an analytics event when it is one of those; any other name is dropped. */
export function step(name: string, page: string): void {
  if (Object.prototype.hasOwnProperty.call(STEPS, name)) countEvent(STEPS[name], page);
}

/** Counts one event on a page (the one on screen by default), once per page in a visit. */
export function countEvent(name: string, page: string = window.location.pathname): void {
  const path = `${name}:${page}`;
  if (sent.has(path)) return;
  sent.add(path);
  send({ event: true, path, title: name });
}

let watching = false;
let onScreen = 0;
let onScreenPath = "";
let frame = false;

function seconds(): void {
  if (document.visibilityState !== "visible") return;
  const path = window.location.pathname;
  if (path !== onScreenPath) {
    onScreenPath = path;
    onScreen = 0;
  }
  onScreen += 1;
  for (const s of STAY) if (onScreen >= s) countEvent(`time-${s}s`);
}

function scrolled(): void {
  frame = false;
  // Moved on from the first screen: a quarter of a screen down, so a nudge of
  // the finger while reading the headline is not counted as a scroll.
  if (window.scrollY >= window.innerHeight / 4) countEvent("scrolled");
  const height = document.documentElement.scrollHeight;
  if (height > 0) {
    const passed = ((window.scrollY + window.innerHeight) / height) * 100;
    for (const d of DEPTH) if (passed >= d) countEvent(`scroll-${d}`);
  }
  // The booking block is the step the home page leads to; reaching it is read
  // apart from depth, because its place on the page changes with the copy.
  const book = document.getElementById("book");
  if (book && book.getBoundingClientRect().top < window.innerHeight * 0.75) countEvent("book-seen");
}

function clicked(e: Event): void {
  const a = (e.target as Element | null)?.closest?.("a[href]");
  const href = a?.getAttribute("href") ?? "";
  for (const [rx, name] of CLICKS) {
    if (rx.test(href)) {
      countEvent(name);
      return;
    }
  }
}

function onScroll(): void {
  if (frame) return;
  frame = true;
  window.requestAnimationFrame(scrolled);
}

let ticking: number | undefined;

/** Starts watching the visit; `how` sends one count through the loaded script. */
export function start(how: Send): void {
  send = how;
  if (watching) return;
  watching = true;
  ticking = window.setInterval(seconds, 1000);
  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("click", clicked, true);
  document.addEventListener("auxclick", clicked, true);
}

/** Stops the watching and forgets what was counted. For tests and hot reload. */
export function stop(): void {
  if (!watching) return;
  watching = false;
  window.clearInterval(ticking);
  window.removeEventListener("scroll", onScroll);
  document.removeEventListener("click", clicked, true);
  document.removeEventListener("auxclick", clicked, true);
  sent.clear();
  onScreen = 0;
  onScreenPath = "";
  frame = false;
}

/*
 * Our own visits stay out of the count. Opening the site once with #not-me at
 * the end of the address, on each phone and computer we use, marks that
 * browser; #count-me undoes it. The script's own switch (#toggle-goatcounter)
 * flips on every visit, so a link opened twice would count again; this one only
 * sets. The mark is the script's own ("skipgc"), so it skips events as well.
 */
export function ownVisits(): void {
  const hash = window.location.hash;
  if (hash !== "#not-me" && hash !== "#count-me") return;
  try {
    if (hash === "#not-me") window.localStorage.setItem("skipgc", "t");
    else window.localStorage.removeItem("skipgc");
  } catch {
    return;
  }
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
  window.alert(
    hash === "#not-me"
      ? "מעכשיו הביקורים מהדפדפן הזה לא נספרים באתר."
      : "מעכשיו הביקורים מהדפדפן הזה נספרים שוב."
  );
}
