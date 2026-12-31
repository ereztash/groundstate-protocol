import {
  useEffect,
  useReducer,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { Link } from "react-router-dom";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import SectionHead from "@/components/landing/SectionHead";
import { WhatsAppIcon } from "@/components/brand/SocialIcons";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { otherOf, pairOf, usePageLanguage } from "@/hooks/useHomeLanguage";
import { usePublicUrl } from "@/hooks/usePublicUrl";
import { trackCtaClick, trackEvent } from "@/lib/analytics";
import type { ClientExcerpt, SessionTurn } from "@/lib/clients";
import {
  sheetText,
  whatsappSelfUrl,
  whatsappSheetUrl,
  whatsappUrl,
  type SheetLine,
} from "@/lib/contact";
import { splitByGeneralWords, uniqueGeneralWords } from "@/lib/generalWordsEn";
import {
  DRAFT_WORDS,
  LABELS,
  ONE_Q,
  QUESTIONS,
  SENTENCE_LABEL,
  SENTENCE_Q,
  TRANSLATED,
  generalWordNote,
  routeExamplesEn,
  sessionMomentsEn,
  worksheetVoicesEn,
} from "@/data/en/bidul";
import "@/components/worksheet.css";
import "./bidul.css";

/**
 * /en/bidul, the five-question sheet in English (3.12).
 *
 * The same tool as src/pages/Bidul.tsx, step for step: the choice of one
 * question or all five, the four questions and then the sentence, a general
 * word quoted back while the reader writes, the sheet to copy, print, send to
 * oneself or send to Erez in WhatsApp. Why it works the way it does is written
 * at the top of Bidul.tsx; this file follows it and does not repeat it.
 *
 * It shares no code with Bidul.tsx on purpose: importing from that page would
 * pull the Hebrew page's chunk into this one. What it shares is its CSS file
 * and the libraries both pages use. The copy is in src/data/en/bidul.ts and
 * below; the general-word check is an English list (src/lib/generalWordsEn.ts)
 * with the same discipline as the Hebrew one.
 *
 * What changes with the language: left to right, the English list, the
 * English first line on the chat to Erez (counted apart from the Hebrew one),
 * its own key in this browser, dates in English, client words marked as
 * translated, and analytics names with "en" in them, so the two pages are
 * counted apart. Events still carry step numbers only, never text, and the
 * sheet is still masked from session recording.
 */

const portrait = `${import.meta.env.BASE_URL}portrait.webp`;

/** The questions that build up to the sentence. */
const COUNT = 4;
/** The step after them: the sentence, which is the fifth question. */
const SENTENCE = COUNT;
const TOTAL = COUNT + 1;
const LIMIT = 600;
/** Its own key: an English sheet never fills the Hebrew page, or back. */
const KEY = "cor.bidul.en.v1";
/** The question the short way asks is this one of the four. */
const ONE = 3;

/** Not chosen yet, the one question, or all five. */
type Route = "" | "one" | "five";

type State = {
  route: Route;
  /** The answer on the short way. */
  quick: string;
  /** ISO time the short way's sheet was taken out, empty until then. */
  quickAt: string;
  /** 0 to 3 is a question, 4 is the sentence. */
  step: number;
  answers: string[];
  sentence: string;
  /** ISO time the sheet was taken out, empty until then. */
  doneAt: string;
};

const EMPTY: State = {
  route: "",
  quick: "",
  quickAt: "",
  step: 0,
  answers: ["", "", "", ""],
  sentence: "",
  doneAt: "",
};

type Action =
  | { type: "restore"; state: State }
  | { type: "choose"; route: Route }
  | { type: "quick"; text: string }
  | { type: "quickFinish"; at: string }
  | { type: "quickEdit" }
  | { type: "toFive" }
  | { type: "write"; index: number; text: string }
  | { type: "sentence"; text: string }
  | { type: "next" }
  | { type: "edit"; index: number }
  | { type: "finish"; at: string }
  | { type: "reopen" }
  | { type: "reset" };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "restore":
      return action.state;
    case "choose":
      return { ...state, route: action.route };
    case "quick":
      return { ...state, quick: action.text };
    case "quickFinish":
      return { ...state, quickAt: action.at };
    case "quickEdit":
      return { ...state, quickAt: "" };
    case "toFive": {
      // The short answer waits in its place among the five, unless that
      // place already holds one.
      const answers = state.answers.map((a, i) =>
        i === ONE && a.trim() === "" ? state.quick : a
      );
      return { ...state, route: "five", answers };
    }
    case "write":
      return {
        ...state,
        answers: state.answers.map((a, i) => (i === action.index ? action.text : a)),
      };
    case "sentence":
      return { ...state, sentence: action.text };
    case "next": {
      // On to the next question still empty, or to the sentence. The first
      // question may stay empty, so it is never gone back to.
      let step = SENTENCE;
      for (let i = state.step + 1; i < COUNT; i++) {
        if (state.answers[i].trim() === "") {
          step = i;
          break;
        }
      }
      return { ...state, step };
    }
    case "edit":
      return { ...state, step: action.index, doneAt: "" };
    case "finish":
      return { ...state, doneAt: action.at };
    case "reopen":
      return { ...state, step: SENTENCE, doneAt: "" };
    case "reset":
      return EMPTY;
  }
}

/** What was saved in this browser, or null. Anything malformed is dropped. */
function readSaved(): State | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<State>;
    if (!Array.isArray(v.answers) || v.answers.length !== COUNT) return null;
    const text = (t: unknown, max = LIMIT) => (typeof t === "string" ? t.slice(0, max) : "");
    const step =
      typeof v.step === "number" && v.step >= 0 && v.step <= SENTENCE
        ? Math.floor(v.step)
        : 0;
    const answers = v.answers.map((a) => text(a));
    const sentence = text(v.sentence);
    const doneAt = text(v.doneAt, 40);
    const wrote = answers.some((a) => a.trim() !== "") || sentence.trim() !== "" || doneAt !== "";
    const route: Route =
      v.route === "one" || v.route === "five" || v.route === ""
        ? v.route
        : wrote
          ? "five"
          : "";
    return {
      route,
      quick: text(v.quick),
      quickAt: text(v.quickAt, 40),
      step,
      answers,
      sentence,
      doneAt,
    };
  } catch {
    return null;
  }
}

/** The reader's sentence without a closing mark; the page adds the point. */
function tailOf(sentence: string): string {
  return sentence.trim().replace(/[.!?…\s]+$/, "");
}

function dateLabel(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

/** Grows the field to its text, so the paper has no scrollbar. */
function fit(el: HTMLTextAreaElement | null) {
  if (!el || el.scrollHeight === 0) return;
  el.style.height = "auto";
  el.style.height = `${el.scrollHeight}px`;
}

/**
 * One stroke for each row of the sheet, read from the left like the page:
 * five on the long way, one on the short. Each one stands off true until its
 * row is answered, then turns into line and stops. Ink only.
 */
const ANGLES = [-62, 34, -16, 48, -30] as const;

const Strokes = ({ settled, className }: { settled: boolean[]; className?: string }) => {
  const width = settled.length * 16 + 8;
  return (
    <svg
      viewBox={`0 0 ${width} 24`}
      className={`bd-strokes ${className ?? ""}`}
      style={{ width: `${(width / 88) * 4.6}rem` }}
      aria-hidden="true"
      focusable="false"
    >
      <g fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round">
        {settled.map((on, i) => {
          const cx = 12 + i * 16;
          return (
            <line
              key={i}
              x1={cx - 5}
              y1={12}
              x2={cx + 5}
              y2={12}
              style={{
                transform: `rotate(${on ? 0 : ANGLES[i % ANGLES.length]}deg)`,
                transformOrigin: `${cx}px 12px`,
              }}
            />
          );
        })}
      </g>
    </svg>
  );
};

/** The reader's text, with the general words from the fixed list marked. */
const Marked = ({ text }: { text: string }) => (
  <>
    {splitByGeneralWords(text).map((part, i) =>
      part.general ? (
        <mark key={i} className="bd-general">
          {part.text}
        </mark>
      ) : (
        <span key={i}>{part.text}</span>
      )
    )}
  </>
);

/**
 * A client's words about the work, in English translation, linked to the
 * profile the Hebrew original was posted on, and marked as translated.
 */
const Voice = ({ voice, className }: { voice: ClientExcerpt; className?: string }) => (
  <figure className={className}>
    <blockquote className="text-lg font-medium leading-relaxed text-foreground">
      “{voice.text}”
    </blockquote>
    <figcaption className="mt-4 text-sm leading-normal text-muted-foreground">
      <a
        href={voice.linkedin}
        target="_blank"
        rel="noopener noreferrer"
        className="font-bold text-foreground underline decoration-foreground/25 underline-offset-4 hover:decoration-primary"
      >
        {voice.attribution}
        <span className="sr-only"> (opens LinkedIn)</span>
      </a>
      {voice.credential && <span>, {voice.credential}</span>}
      <span className="mt-2 block">{TRANSLATED}</span>
    </figcaption>
  </figure>
);

/**
 * One turn of a session moment, set as a line of a transcript: who spoke in
 * the margin, what was said beside it. A client's name is a struck-out bar.
 */
const Turn = ({ turn }: { turn: SessionTurn }) => (
  <>
    {turn.later && (
      <p className="bd-turn" data-who="gap">
        <span className="bd-turn__who" aria-hidden="true" />
        <span className="bd-turn__what">A few lines later</span>
      </p>
    )}
    <p className="bd-turn" data-who={turn.who}>
      <span className="bd-turn__who">
        {turn.who === "erez" ? (
          "Erez"
        ) : (
          <>
            <span className="bd-redact" aria-hidden="true" />
            <span className="sr-only">Client, name blacked out</span>
          </>
        )}
        <span className="sr-only">: </span>
      </span>
      <span className="bd-turn__what">{turn.text}</span>
    </p>
  </>
);

const BidulEn = () => {
  useDocumentMeta({
    title: "Business differentiation for freelancers in five questions | COR-SYS",
    description:
      "The five questions I ask freelancers when we look for their business differentiation. About ten minutes, and at the end you have one page and a draft of a unique value proposition, in your own words.",
    path: "/en/bidul/",
    ogTitle: "Why would they choose you?",
    ogDescription: "Five questions, about ten minutes, and one page in your own words.",
  });
  const pair = pairOf("bidul");
  usePageLanguage("en", pair);

  const pub = usePublicUrl();
  const [state, dispatch] = useReducer(reducer, EMPTY);
  const [ready, setReady] = useState(false);
  const [nudge, setNudge] = useState(false);
  const [copied, setCopied] = useState<"" | "ok" | "fail">("");
  const [askClear, setAskClear] = useState(false);

  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const chooseRef = useRef<HTMLHeadingElement>(null);
  const sheetRef = useRef<HTMLElement>(null);
  const moveFocus = useRef(false);

  // What was written here before comes back after the first paint, so the
  // prerendered page and the first client render are the same empty sheet.
  useEffect(() => {
    const saved = readSaved();
    if (saved) dispatch({ type: "restore", state: saved });
    setReady(true);
    // Scopes the print rules to this page while it is mounted.
    document.documentElement.classList.add("bd-doc");
    return () => document.documentElement.classList.remove("bd-doc");
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      // Private mode or a full store: the sheet still works for this visit.
    }
  }, [ready, state]);

  const choosing = state.route === "";
  const onOne = state.route === "one";
  const done = state.doneAt !== "";
  const quickDone = state.quickAt !== "";
  /** The sheet on screen has been taken out, on whichever way. */
  const sheetDone = onOne ? quickDone : done;

  // Focus follows the reader: to the next field, to the finished sheet, or
  // back to the choice.
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    if (choosing) chooseRef.current?.focus();
    else if (sheetDone) resultRef.current?.focus();
    else fieldRef.current?.focus();
  }, [state.step, state.route, choosing, sheetDone]);

  useEffect(() => {
    fit(fieldRef.current);
  }, [state.step, state.route, sheetDone, ready]);

  const onSentence = !onOne && state.step === SENTENCE;
  const current = onOne
    ? state.quick
    : onSentence
      ? state.sentence
      : state.answers[state.step];
  const startedFive =
    state.answers.some((a) => a.trim() !== "") || state.sentence.trim() !== "";
  const started = onOne ? state.quick.trim() !== "" : startedFive;
  const tail = tailOf(state.sentence);
  const settled = onOne
    ? [quickDone && state.quick.trim() !== ""]
    : [
        ...state.answers.map((a, i) => a.trim() !== "" && (done || state.step !== i)),
        done && tail !== "",
      ];

  // A general word in what is being written is quoted back, live. It never
  // blocks. The first answer is left alone, since it is meant to be what
  // already exists.
  const caught = !onOne && state.step === 0 ? [] : uniqueGeneralWords(current);
  const note = nudge
    ? "Write a few words, and then we'll go on."
    : caught.length > 0
      ? generalWordNote(caught[0])
      : "";

  // The sentence is the reader's alone: no lead of ours in front of it. The
  // short way has no sentence, only its one row.
  const fullSentence = onOne ? "" : tail;
  const lines: SheetLine[] = onOne
    ? [{ label: LABELS[ONE], text: state.quick }]
    : state.answers.map((text, i) => ({
        label: LABELS[i],
        text,
      }));
  // The English first line on both ways, so a chat from either one is found
  // and counted apart from the Hebrew page.
  const waHref = whatsappSheetUrl(fullSentence, lines, "en");
  const selfHref = () =>
    whatsappSelfUrl(fullSentence, lines, window.location.href.split("#")[0]);
  /* The chat links carry the reader's answers, and nothing that reads the page
     may see them: the address on the page holds no answers, the click writes
     them in just before the browser follows the link and takes them out right
     after. The reasons are written beside the same code in Bidul.tsx. */
  const keepToLink = (label: string, full: string) => {
    const bare = full.split("?")[0];
    const follow = (e: MouseEvent<HTMLAnchorElement>) => {
      e.stopPropagation();
      const a = e.currentTarget;
      a.href = full;
      window.setTimeout(() => {
        a.href = bare;
      });
    };
    return {
      href: bare,
      onClick: (e: MouseEvent<HTMLAnchorElement>) => {
        trackCtaClick(label);
        follow(e);
      },
      onAuxClick: (e: MouseEvent<HTMLAnchorElement>) => {
        if (e.button === 1) follow(e);
      },
      onContextMenu: follow,
    };
  };
  const anyMarked =
    uniqueGeneralWords([fullSentence, ...lines.map((l) => l.text)].join("\n")).length > 0;

  // The first question may be skipped; the rest, and the short way's one
  // question, need a few words.
  const mayPass = !onOne && (onSentence || state.step === 0);

  const onChoose = (route: Route) => {
    setNudge(false);
    setAskClear(false);
    moveFocus.current = true;
    if (route) trackEvent("bidul_en_route", { route });
    dispatch({ type: "choose", route });
  };

  const onToFive = () => {
    setCopied("");
    moveFocus.current = true;
    trackEvent("bidul_en_route", { route: "five", from: "one" });
    dispatch({ type: "toFive" });
  };

  const onNext = () => {
    if (!mayPass && current.trim() === "") {
      setNudge(true);
      fieldRef.current?.focus();
      return;
    }
    setNudge(false);
    moveFocus.current = true;
    if (onOne) {
      trackEvent("bidul_en_one_complete");
      dispatch({ type: "quickFinish", at: new Date().toISOString() });
    } else if (onSentence) {
      trackEvent("bidul_en_complete", { with_sentence: tail !== "" });
      dispatch({ type: "finish", at: new Date().toISOString() });
    } else {
      trackEvent("bidul_en_step", { step: state.step + 1 });
      dispatch({ type: "next" });
    }
  };

  const onType = (text: string) => {
    if (nudge) setNudge(false);
    if (onOne) dispatch({ type: "quick", text });
    else if (onSentence) dispatch({ type: "sentence", text });
    else dispatch({ type: "write", index: state.step, text });
    fit(fieldRef.current);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      onNext();
    }
  };

  const onEdit = (index: number) => {
    setNudge(false);
    moveFocus.current = true;
    dispatch({ type: "edit", index });
  };

  const onReopen = () => {
    setCopied("");
    moveFocus.current = true;
    dispatch(onOne ? { type: "quickEdit" } : { type: "reopen" });
  };

  const onStart = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    trackCtaClick("en_bidul_start");
    // Focus inside the tap, so a phone raises its keyboard; then bring the
    // sheet under the fixed header.
    if (choosing) chooseRef.current?.focus({ preventScroll: true });
    else if (sheetDone) resultRef.current?.focus({ preventScroll: true });
    else fieldRef.current?.focus({ preventScroll: true });
    sheetRef.current?.scrollIntoView?.({ block: "start" });
  };

  const onCopy = async () => {
    trackEvent("bidul_en_copy");
    try {
      await navigator.clipboard.writeText(sheetText(fullSentence, lines));
      setCopied("ok");
    } catch {
      setCopied("fail");
    }
  };

  const onPrint = () => {
    trackEvent("bidul_en_print");
    window.print();
  };

  const onClear = () => {
    setAskClear(false);
    setNudge(false);
    setCopied("");
    // Starting over goes back to the choice of the two ways.
    moveFocus.current = true;
    dispatch({ type: "reset" });
  };

  const startLabel = choosing
    ? "Choose one question or five"
    : sheetDone
      ? "To your sheet"
      : started
        ? "Continue where you left off"
        : onOne
          ? "To the question"
          : "Start with the first question";

  const progress = done ? "" : `Question ${state.step + 1} of ${TOTAL}`;

  /** The open row: the question, the ruled field, the live note, the step on. */
  const field = (opts: {
    id: string;
    ask: string;
    why: string;
    lines: 2 | 4;
    button: string;
  }) => (
    <div className="ld-in">
      <h3 id={`${opts.id}-q`} className="bd-q mt-2">
        {opts.ask}
      </h3>
      <p id={`${opts.id}-why`} className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {opts.why}
      </p>

      <textarea
        ref={fieldRef}
        id={opts.id}
        className="bd-field"
        data-lines={opts.lines}
        rows={opts.lines}
        maxLength={LIMIT}
        value={current}
        onChange={(e) => onType(e.target.value)}
        onKeyDown={onKeyDown}
        aria-labelledby={`${opts.id}-q`}
        aria-describedby={`${opts.id}-why ${opts.id}-note`}
      />

      <p
        id={`${opts.id}-note`}
        role="status"
        aria-live="polite"
        className="bd-note mt-4 text-sm font-semibold leading-relaxed text-accent"
      >
        {note}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
        <button type="button" className="ld-cta w-full sm:w-auto" onClick={onNext}>
          {opts.button}
        </button>
        {LIMIT - current.length <= 80 && (
          <p className="text-sm text-muted-foreground">
            {LIMIT - current.length} characters left.
          </p>
        )}
      </div>
    </div>
  );

  /** Under the open sheet, on either way: speaking instead of typing, where
      the writing is kept, the way back to the choice, and starting over. */
  const notes = (
    <div className="bd-noprint mt-8 text-sm leading-relaxed text-foreground">
      <p>You can also speak instead of typing, with the microphone on your phone's keyboard.</p>
      <p className="mt-2">
        What you write is saved only in this browser, so you can come back to it.
        It is not sent anywhere until you choose to send it.
      </p>
      {!started && (
        <button type="button" className="bd-textbtn mt-2" onClick={() => onChoose("")}>
          Back to the choice
        </button>
      )}
      {started && !askClear && (
        <button
          type="button"
          className="bd-textbtn mt-2"
          onClick={() => setAskClear(true)}
        >
          Erase everything and start over
        </button>
      )}
      {askClear && (
        <p className="mt-2 flex flex-wrap items-center gap-x-6">
          <span className="font-semibold">Erase everything you wrote?</span>
          <button type="button" className="bd-textbtn" onClick={onClear}>
            Yes, erase
          </button>
          <button
            type="button"
            className="bd-textbtn"
            onClick={() => setAskClear(false)}
          >
            Keep it
          </button>
        </p>
      )}
    </div>
  );

  /** Under a finished sheet: the foot that says what the marks are and are
      not, and the one question to put to a reader. */
  const sheetFoot = (what: "sentence" | "answer") => (
    <div className="bd-sheet-foot text-sm leading-relaxed text-muted-foreground">
      <p>
        {anyMarked
          ? "The wavy line marks words from a fixed list of general words in English. The page does not understand the text, so it can miss a word or mark one by mistake."
          : what === "sentence"
            ? "The page found no word here from the fixed list of general words in English. It does not understand the text, so this does not yet mean the sentence is sharp."
            : "The page found no word here from the fixed list of general words in English. It does not understand the text, so this does not yet mean the answer is sharp."}
      </p>
      <p className="mt-2 text-foreground">
        {what === "sentence"
          ? "Before you use the sentence, read it aloud to one person who knows your work, and ask them what they heard."
          : "Before you use the answer, read it aloud to one person who knows your work, and ask them what they heard."}
      </p>
      <p className="mt-2 font-semibold text-foreground">The five questions, Erez Tal-Shir</p>
    </div>
  );

  /** The step to Erez, the copy, print and edit links, and the status line. */
  const sendRow = (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
        <a
          target="_blank"
          rel="noopener noreferrer"
          {...keepToLink(onOne ? "whatsapp_en_bidul_one" : "whatsapp_en_bidul_sheet", waHref)}
          className="ld-cta w-full shrink-0 sm:w-auto"
        >
          <WhatsAppIcon className="h-5 w-5 shrink-0" />
          Send the sheet to Erez on WhatsApp
          <span className="sr-only"> (opens WhatsApp)</span>
        </a>
        <p className="text-sm leading-relaxed text-foreground">
          The sheet opens in your WhatsApp as a ready message, and you send it.
        </p>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-6">
        <button type="button" className="bd-textbtn" onClick={onCopy}>
          Copy the sheet
        </button>
        <button type="button" className="bd-textbtn" onClick={onPrint}>
          Print or save as a file
        </button>
        <button type="button" className="bd-textbtn" onClick={onReopen}>
          {onOne ? "Edit the answer" : "Edit answers"}
        </button>
      </div>
      <p role="status" aria-live="polite" className="bd-note text-sm font-semibold text-foreground">
        {copied === "ok"
          ? "The sheet was copied."
          : copied === "fail"
            ? "Copying did not work in this browser. You can select the text on the page and copy it."
            : ""}
      </p>
    </>
  );

  /* The break a page cannot give: the sheet goes to the reader's own chat,
     with the way back to it. A function, since the link reads the address
     and is only built once a sheet is out. */
  const selfBlock = () => (
    <div className="mt-6 max-w-xl border-t border-foreground/15 pt-6 text-sm leading-relaxed text-foreground">
      <p>
        For four of the seven people I mentored on differentiation, the clearest
        sentence came only in the second session, after a break. The sheet is
        saved in this browser, and you can send it to yourself and come back to
        it tomorrow.
      </p>
      <a
        target="_blank"
        rel="noopener noreferrer"
        {...keepToLink("whatsapp_en_bidul_self", selfHref())}
        className="bd-textbtn mt-2"
      >
        Send the sheet to myself on WhatsApp
        <span className="sr-only"> (opens WhatsApp)</span>
      </a>
    </div>
  );

  return (
    <div className="bd-page ld-paper min-h-screen overflow-x-clip text-foreground">
      <a href="#bidul-main" className="skip-to-content">
        Skip to content
      </a>

      <SiteHeader lang="en" otherTo={otherOf(pair, "en")} />

      <main id="bidul-main" dir="ltr">
        {/* First screen: who is asking, what it is, for whom and how long,
            and the one step. id="hero" holds the consent banner back until
            this screen has scrolled away, as on the Hebrew page. */}
        <section
          id="hero"
          aria-labelledby="bidul-title"
          className="bd-noprint relative pt-24 pb-14 md:pt-32 md:pb-20"
        >
          <div className="mx-auto grid max-w-6xl items-start gap-10 px-4 sm:px-6 md:grid-cols-[1.15fr_0.85fr] md:gap-14">
            <div>
              <div className="flex items-center gap-4">
                <img
                  src={pub(portrait)}
                  alt="Portrait: a man in a dark coat and a white shirt, looking straight at the camera, against an olive green background."
                  width={48}
                  height={48}
                  loading="eager"
                  decoding="async"
                  className="h-12 w-12 shrink-0 rounded-full border border-border object-cover"
                />
                <p className="text-sm leading-normal">
                  <span className="block font-bold text-foreground">Erez Tal-Shir</span>
                  <span className="text-muted-foreground">
                    Social worker and technologist, business consultant for freelancers
                  </span>
                </p>
              </div>

              <p className="cor-overline-he mt-8 !text-base">
                Business differentiation for freelancers, one question or five
              </p>

              <h1 id="bidul-title" className="cor-display mt-4 text-foreground">
                I ask five questions, and you write why people choose you
                <span className="cor-point">.</span>
              </h1>

              <p className="cor-body-lg mt-6 max-w-xl font-medium text-foreground">
                These are the questions I ask freelancers when we look for their
                differentiation. We go over one client and one thing you did for
                them, and only at the end do you write a sentence. The five
                questions take about ten minutes, and you can also answer just
                one. I don't write a single word on the page, so everything on it
                will come from you.
              </p>

              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
                <a
                  href="#sheet"
                  onClick={onStart}
                  aria-describedby="bidul-cta-note"
                  className="ld-cta w-full shrink-0 sm:w-auto sm:whitespace-nowrap"
                >
                  {startLabel}
                </a>
                <p id="bidul-cta-note" className="text-sm leading-relaxed text-muted-foreground">
                  What you write stays in your browser. No AI here, and no sign-up.
                </p>
              </div>
            </div>

            {/* The two sheets tell the page in one look: a draft of the words
                everyone writes, and over it a client's own words about hers. */}
            <div className="md:mt-10">
              <div
                className="ld-draft bd-draft"
                style={{ "--tilt": "1.6deg" } as CSSProperties}
              >
                <p className="bd-draft-words">
                  {DRAFT_WORDS.map((w) => (
                    <span key={w} className="bd-general">
                      {w}
                    </span>
                  ))}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                  Your competitors write these words about themselves too.
                </p>
              </div>
              <Voice
                voice={worksheetVoicesEn.ownWords}
                className="ld-sheet bd-over p-6 sm:p-8"
              />
            </div>
          </div>
        </section>

        {/* The sheet, on the desk. Masked from session recording: what is
            typed here is the reader's, and stays theirs. */}
        <section
          id="sheet"
          ref={sheetRef}
          aria-labelledby="sheet-title"
          data-clarity-mask="true"
          className="bd-anchor bd-desk ld-desk ld-section"
        >
          <div className={`mx-auto px-4 sm:px-6 ${choosing ? "max-w-5xl" : "max-w-3xl"}`}>
            {/* Before anything is written: two ways, each with what it asks,
                a real answer from a session, and what comes out of it. */}
            {choosing && (
              <div className="ld-in">
                <h2
                  id="sheet-title"
                  ref={chooseRef}
                  tabIndex={-1}
                  className="cor-title text-foreground"
                >
                  You can start with one question, or with all five.
                </h2>
                <p className="cor-body-lg mt-4 max-w-2xl text-foreground">
                  What you write stays in your browser. At the end you can send
                  the sheet to yourself, or to me on WhatsApp.
                </p>

                <ul className="bd-routes mt-8">
                  <li className="ld-sheet bd-route">
                    <p className="text-xs font-bold text-primary">One question</p>
                    <h3 className="bd-q mt-2">
                      If you have time for one question, this is the one I would choose.
                    </h3>
                    <p className="bd-route__ask">{ONE_Q.ask}</p>

                    <div className="bd-eg">
                      <p className="bd-eg__label">
                        This is how an answer to a question like this sounds, from a
                        differentiation session
                      </p>
                      {routeExamplesEn.one.map((turn) => (
                        <Turn key={turn.text} turn={turn} />
                      ))}
                      <p className="mt-2 text-xs text-muted-foreground">{TRANSLATED}</p>
                    </div>

                    <p className="bd-route__label">What you get</p>
                    <p className="bd-route__out mt-2 text-sm leading-relaxed text-foreground">
                      A sheet with your answer. From there you can go on to the other
                      questions, and the answer will wait there.
                    </p>
                    <button
                      type="button"
                      className="ld-cta bd-route__go w-full sm:w-auto"
                      onClick={() => onChoose("one")}
                    >
                      Answer one question
                    </button>
                  </li>

                  <li className="ld-sheet bd-route">
                    <p className="text-xs font-bold text-primary">All five questions</p>
                    <h3 className="bd-q mt-2">
                      At the end you write one sentence, in your own words, on why
                      people should choose you.
                    </h3>
                    <p className="bd-route__ask">
                      About ten minutes, in the order I go through with freelancers in
                      a differentiation session.
                    </p>
                    <ol className="bd-route__steps">
                      {[...LABELS, SENTENCE_LABEL].map((label, i) => (
                        <li key={label}>
                          {label}
                          {i === 0 && <span className="text-muted-foreground"> (optional)</span>}
                        </li>
                      ))}
                    </ol>

                    <div className="bd-eg">
                      <p className="bd-eg__label">
                        From the same session, about what was done for the client
                      </p>
                      {routeExamplesEn.five.map((turn) => (
                        <Turn key={turn.text} turn={turn} />
                      ))}
                      <p className="mt-2 text-xs text-muted-foreground">{TRANSLATED}</p>
                    </div>

                    <p className="bd-route__label">What you get</p>
                    <p className="bd-route__out mt-2 text-sm leading-relaxed text-foreground">
                      A sheet with your sentence at the top, and the four answers below it.
                    </p>
                    <button
                      type="button"
                      className="ld-cta bd-route__go w-full sm:w-auto"
                      onClick={() => onChoose("five")}
                    >
                      Go through the five questions
                    </button>
                  </li>
                </ul>
              </div>
            )}

            {/* The short way: the one question, on a sheet of one row. */}
            {onOne && !quickDone && (
              <>
                <div className="ld-sheet ld-stack bd-print">
                  <div className="bd-sheet-head">
                    <div className="bd-sheet-title">
                      <h2
                        id="sheet-title"
                        className="font-heading text-2xl font-black text-foreground"
                      >
                        One question
                      </h2>
                    </div>
                    <Strokes settled={settled} className="text-foreground" />
                  </div>
                  <div className="bd-row" data-state="open">
                    <span className="bd-row__n" aria-hidden="true" />
                    <div className="bd-row__body">
                      <p className="text-xs font-bold text-primary">{LABELS[ONE]}</p>
                      {field({
                        id: "bidul-one",
                        ask: ONE_Q.ask,
                        why: ONE_Q.why,
                        lines: 4,
                        button: "Get the sheet",
                      })}
                    </div>
                  </div>
                </div>
                {notes}
              </>
            )}

            {onOne && quickDone && (
              <>
                <article className="ld-sheet ld-stack bd-print ld-in" aria-labelledby="sheet-title">
                  <div className="bd-sheet-head">
                    <p className="text-sm font-bold text-primary">
                      Worksheet, {dateLabel(state.quickAt)}
                    </p>
                    <Strokes settled={settled} className="text-foreground" />
                  </div>
                  <div className="bd-row" data-state="kept">
                    <span className="bd-row__n" aria-hidden="true" />
                    <div className="bd-row__body">
                      <h2
                        id="sheet-title"
                        ref={resultRef}
                        tabIndex={-1}
                        className="text-xs font-bold text-primary"
                      >
                        {LABELS[ONE]}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {ONE_Q.ask}
                      </p>
                      <p className="bd-answer mt-2">
                        <Marked text={state.quick} />
                      </p>
                    </div>
                  </div>
                  {sheetFoot("answer")}
                </article>

                <div className="bd-noprint mt-8">
                  {sendRow}

                  {/* The long way, with this answer already in its place. */}
                  <div className="mt-6 max-w-xl border-t border-foreground/15 pt-6 text-sm leading-relaxed text-foreground">
                    <p>
                      In the five questions, you end by writing one sentence in your
                      own words on why people should choose you. This answer will
                      already be waiting there, in the fourth question.
                    </p>
                    <button type="button" className="bd-textbtn mt-2 font-bold" onClick={onToFive}>
                      Go on to the five questions
                    </button>
                  </div>

                  {selfBlock()}
                </div>
              </>
            )}

            {state.route === "five" && !done && (
              <>
                <div className="ld-sheet ld-stack bd-print">
                  <div className="bd-sheet-head">
                    <div className="bd-sheet-title">
                      <h2
                        id="sheet-title"
                        className="font-heading text-2xl font-black text-foreground"
                      >
                        The five questions
                      </h2>
                      <p className="bd-noprint text-sm font-semibold text-muted-foreground">
                        {progress}
                      </p>
                    </div>
                    <Strokes settled={settled} className="text-foreground" />
                  </div>

                  <ol className="bd-rows">
                    {QUESTIONS.map((q, i) => {
                      const open = i === state.step;
                      const kept = !open && state.answers[i].trim() !== "";
                      const label = LABELS[i];
                      return (
                        <li
                          key={i}
                          className="bd-row"
                          data-state={open ? "open" : kept ? "kept" : "ahead"}
                        >
                          <span className="bd-row__n" aria-hidden="true">
                            {i + 1}
                          </span>
                          <div className="bd-row__body" data-kept={kept ? "" : undefined}>
                            <p
                              className={`text-xs font-bold ${
                                open || kept ? "text-primary" : "text-muted-foreground"
                              }`}
                            >
                              {label}
                            </p>
                            {open &&
                              field({
                                id: `bidul-q${i + 1}`,
                                ask: q.ask,
                                why: q.why,
                                lines: 4,
                                button:
                                  i === 0 && current.trim() === ""
                                    ? "Skip to the next question"
                                    : "Continue",
                              })}
                            {kept && (
                              <>
                                <p className="bd-answer">{state.answers[i]}</p>
                                <button
                                  type="button"
                                  className="bd-textbtn bd-noprint"
                                  onClick={() => onEdit(i)}
                                >
                                  Edit
                                  <span className="sr-only">, {label}</span>
                                </button>
                              </>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ol>

                  <div className="bd-row bd-sum" data-state={onSentence ? "open" : "ahead"}>
                    <span className="bd-row__n" aria-hidden="true" />
                    <div className="bd-row__body">
                      <p
                        className={`text-xs font-bold ${
                          onSentence ? "text-primary" : "text-muted-foreground"
                        }`}
                      >
                        The sentence
                      </p>
                      {onSentence ? (
                        field({
                          id: "bidul-sentence",
                          ask: SENTENCE_Q.ask,
                          why: SENTENCE_Q.why,
                          lines: 2,
                          button: "Get the sheet",
                        })
                      ) : (
                        <p className="bd-lead mt-2" data-ahead="">
                          <span className="bd-blank" aria-hidden="true" />
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                {notes}
              </>
            )}

            {state.route === "five" && done && (
              <>
                {/* The finished sheet: a dated document in the reader's words. */}
                <article className="ld-sheet ld-stack bd-print ld-in" aria-labelledby="sheet-title">
                  <div className="bd-sheet-head">
                    <p className="text-sm font-bold text-primary">
                      Worksheet, {dateLabel(state.doneAt)}
                    </p>
                    <Strokes settled={settled} className="text-foreground" />
                  </div>

                  <div className="bd-result-head">
                    <h2
                      id="sheet-title"
                      ref={resultRef}
                      tabIndex={-1}
                      className="cor-title bd-result-title text-foreground"
                    >
                      {tail ? (
                        <Marked text={tail} />
                      ) : (
                        <>
                          <span className="bd-blank" aria-hidden="true" />
                          <span className="sr-only">The sentence is not written yet</span>
                        </>
                      )}
                      <span className="cor-point">.</span>
                    </h2>
                  </div>

                  <ol className="bd-rows">
                    {lines.map((line, i) => (
                      <li key={i} className="bd-row" data-state="kept">
                        <span className="bd-row__n" aria-hidden="true">
                          {i + 1}
                        </span>
                        <div className="bd-row__body">
                          <p className="text-xs font-bold text-primary">{line.label}</p>
                          <p className="bd-answer mt-2">
                            <Marked text={line.text} />
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>

                  {sheetFoot("sentence")}
                </article>

                <div className="bd-noprint mt-8">
                  {sendRow}
                  {selfBlock()}
                </div>
              </>
            )}
          </div>
        </section>

        {/* How it sounds inside a session: two moments off the transcripts,
            translated, with nobody named. */}
        <section aria-labelledby="talk-title" className="bd-noprint bd-talk-band ld-section">
          <div className="mx-auto grid max-w-6xl items-start gap-10 px-4 sm:px-6 bd-cols-b md:gap-14">
            <div>
              <SectionHead label="From the sessions" />
              <h2 id="talk-title" className="cor-title mt-6 text-foreground">
                This is how it sounds inside a session.
              </h2>
              <p className="cor-body-lg mt-4 max-w-xl text-foreground">
                These are two moments from my transcripts, and I blacked out the
                names.
              </p>
              <p className="mt-4 text-sm text-muted-foreground">{TRANSLATED}</p>
            </div>
            <ul className="ld-sheet bd-talk">
              {sessionMomentsEn.map((turns) => (
                <li key={turns[0].text} className="bd-moment">
                  {turns.map((turn) => (
                    <Turn key={turn.text} turn={turn} />
                  ))}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* What the sheet cannot do, said plainly, and the step that does it. */}
        <section aria-labelledby="between-title" className="bd-noprint ld-section">
          <div className="mx-auto grid max-w-6xl items-start gap-10 px-4 sm:px-6 bd-cols-a md:gap-14">
            <div>
              <SectionHead label="What the page does not do" />
              <h2 id="between-title" className="cor-title mt-6 text-foreground">
                The page does not hear what is between the lines.
              </h2>
              <p className="cor-body-lg mt-4 max-w-xl text-foreground">
                The page marks words from a fixed list, and it does not hear what
                you cut short or said only in passing. When someone tells me
                "that's just the right way to do it", I think that's where the
                differentiation is hiding.
              </p>
              <p className="cor-body-lg mt-4 max-w-xl text-foreground">
                Send me the sheet, and I'll tell you what I hear in it, and what is
                missing for a client to say "this is for me". If we set up a call,
                we'll start from it.
              </p>

              {/* Masked like the sheet: once it is done, this link's address
                  holds the answers. */}
              <div
                data-clarity-mask="true"
                className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6"
              >
                {sheetDone ? (
                  <a
                    target="_blank"
                    rel="noopener noreferrer"
                    {...keepToLink("whatsapp_en_bidul_between", waHref)}
                    className="ld-cta w-full shrink-0 sm:w-auto"
                  >
                    <WhatsAppIcon className="h-5 w-5 shrink-0" />
                    Send the sheet
                    <span className="sr-only"> (opens WhatsApp)</span>
                  </a>
                ) : (
                  <a
                    href="#sheet"
                    onClick={onStart}
                    className="ld-cta w-full shrink-0 sm:w-auto"
                  >
                    {started ? "Back to the sheet to finish" : startLabel}
                  </a>
                )}
                <p className="text-sm leading-relaxed text-muted-foreground">
                  You can also{" "}
                  <a
                    href={whatsappUrl("en", "sentence")}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackCtaClick("whatsapp_en_bidul_sentence")}
                    className="ld-link"
                  >
                    write me just the sentence
                    <span className="sr-only"> (opens WhatsApp)</span>
                  </a>
                  , or{" "}
                  {/* A full load of /en/#book: the English home page lands on
                      its prerendered booking section by itself (as in About). */}
                  <a href="/en/#book" className="ld-link">
                    book a fit call
                  </a>
                  .
                </p>
              </div>

              {/* The same questions for a reader who would sooner answer them
                  inside a chat (31.12), as on the Hebrew page. */}
              <p className="mt-6 max-w-xl text-sm leading-relaxed text-muted-foreground">
                Would you rather answer in the chat you already use?{" "}
                <Link to="/en/bidul/prompt/" className="ld-link">
                  The same five questions, as a text to paste
                </Link>
                .
              </p>

              <p className="mt-8 max-w-xl border-t border-foreground/15 pt-6 text-sm leading-relaxed text-muted-foreground">
                In the 30-day mentoring, we build the sentence, the pricing and the
                first outreach together.
              </p>
            </div>

            <Voice voice={worksheetVoicesEn.betweenLines} className="ld-sheet p-6 sm:p-8 md:mt-12" />
          </div>
        </section>

        {/* Where the questions come from: the two professions, in his words
            and in facts he has published, and why the sheet only asks. */}
        <section aria-labelledby="origin-title" className="bd-noprint ld-band-sheet ld-section">
          <div className="mx-auto grid max-w-6xl items-start gap-10 px-4 sm:px-6 bd-cols-b md:gap-14">
            <div className="md:order-2">
              <SectionHead label="Business social work" />
              <h2 id="origin-title" className="cor-title mt-6 text-foreground">
                These questions come from two professions.
              </h2>
              <p className="cor-body-lg mt-4 max-w-xl text-foreground">
                I studied social work at Tel-Hai College, in the stress and trauma
                track, and since 2015 I have worked with young people. Today I am a
                business consultant for freelancers, and I work on differentiation,
                positioning and narrative psychology.
              </p>
              <p className="cor-body-lg mt-4 max-w-xl text-foreground">
                In social work I listen to the story a person tells about
                themselves, and in business consulting I ask who will choose them
                and why. I think differentiation is found where the two meet.
              </p>
              <p className="cor-body-lg mt-4 max-w-xl text-foreground">
                I went through the transcripts of my sessions, move by move. When I
                worked with what the client said, they rephrased it in their own
                words more often than when I brought them a tool or an explanation
                of my own. When I offered wording of my own, there were times it
                was turned down on the spot. That is why the page only asks.
              </p>
              <p className="cor-body-lg mt-4 max-w-xl text-foreground">
                The order of the questions comes from there too. When I asked
                directly what set them apart, none of the seven people I mentored
                answered with a sentence of their own. The sentence came when we
                talked about one client, and then about what would have been
                different for that client with another professional, or when I
                asked them to say it to a client who doesn't believe it.
              </p>
              <Link to="/en/about/" className="ld-link mt-6 inline-block">
                More about how I work
              </Link>
            </div>

            <div className="grid gap-6 md:order-1 md:mt-12">
              <img
                src={pub(portrait)}
                alt=""
                width={160}
                height={160}
                loading="lazy"
                decoding="async"
                className="bd-portrait rounded-full border border-border object-cover"
              />
              <Voice voice={worksheetVoicesEn.alreadyThere} className="border-t border-foreground/15 pt-6" />
            </div>
          </div>
        </section>
      </main>

      <SiteFooter lang="en" callLine={false} otherTo={otherOf(pair, "en")} />
    </div>
  );
};

export default BidulEn;
