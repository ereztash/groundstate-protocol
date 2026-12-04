import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { ArrowLeft, Calendar } from "lucide-react";
import { CALENDLY_URL } from "@/lib/calendly";
import { trackCtaClick, trackEvent } from "@/lib/analytics";
import { WHATSAPP_DISPLAY, whatsappUrl } from "@/lib/contact";
import { replyWhen } from "@/lib/replyPromise";
import { WhatsAppIcon } from "@/components/brand/SocialIcons";
import { firstCallWords } from "@/lib/clients";
import { useDiagnosticForm } from "./DiagnosticFormProvider";
import SpotsLeft from "./SpotsLeft";
import SectionHead from "./SectionHead";
import CopyNumber from "./CopyNumber";

const BookingSection = lazy(() => import("./BookingSection"));
const portrait = `${import.meta.env.BASE_URL}portrait.webp`;
const DiagnosticFormSection = lazy(() => import("./DiagnosticFormSection"));

/**
 * The page's one destination. Every CTA on the landing page lands here.
 *
 * Until 2026-09-29 the path to a call was a two-step form, and the calendar
 * opened only after it. A form that ends in "I'll get back to you" depends on
 * the operator noticing an email, and a call with no date on it is the leak
 * the first-call records point at. So the calendar comes first: a visitor who
 * is ready picks a slot and leaves with a date. The form stays, one tap away,
 * for the reader who would rather be called.
 *
 * The Calendly embed is a third-party iframe of several hundred kB, so since
 * 30.11 it sits behind a facade: a button in the page's own type, and nothing
 * from Calendly loads until the visitor asks for it, by that button or by a
 * CTA that names the call. Until then it mounted as the block came within
 * 800px, so everyone who scrolled that far loaded it and met Calendly's
 * English cookie banner, wanted or not. The button is a real link to the
 * calendar, so before the page's code runs, or without JS, it still opens it,
 * in a new window.
 *
 * WhatsApp with the number written out (2026-10-01): the channel Israeli
 * readers reach for first, and a visible number is itself a sign that someone
 * answers it. Until 1.12 it was a grey line under the two tabs; in the five
 * days before, 6 visitors reached this block and none wrote or booked. Picking
 * a slot with a stranger is the bigger step, so WhatsApp now comes first, as a
 * card whose first message is already written (whatsappUrl). The calendar keeps
 * the page's one dark button. Locked prediction ACQ-N44, read on 29.12.
 *
 * The card's ask (4.12, option א, Erez: «תעשה את זה בבקשה»): in the 7 days to
 * 4.12, 32 visitors read to the end of the page and none wrote. A chat that
 * opens with "I'd like to hear about a fit call" asks for a call with a
 * stranger and returns nothing until it happens. The card now asks for one
 * sentence, what you sell and to whom, and says what comes back and when: the
 * first thing Erez would change, by his reply rule (replyWhen, his decision of
 * 3.10). Locked prediction ACQ-N51, read on 31.1.2027.
 */
const STATIONS = [
  "מתחילים במה שתקוע, ובמה שכבר ניסיתם.",
  "מחפשים משהו מסוים שעשיתם פעם ואתם גאים בו.",
  "אני אומר בקול מה שאני שומע, ומתקנים ביחד.",
  "בודקים אם זה מתאים, ומאיפה מתחילים.",
];

type Mode = "calendar" | "form";

const WARM = ["https://calendly.com", "https://assets.calendly.com"];
let warmed = false;

/**
 * As the block comes near: a connection to Calendly and the page's own embed
 * code, fetched ahead so the click waits less. Only a connection is opened; no
 * request goes to Calendly and none of its code runs. Whether the browser
 * reuses that connection inside Calendly's frame depends on how it partitions
 * connections between sites, so the gain is cheap and not yet measured.
 */
function warmCalendly() {
  if (warmed || typeof document === "undefined") return;
  warmed = true;
  for (const href of WARM) {
    const link = document.createElement("link");
    link.rel = "preconnect";
    link.href = href;
    document.head.appendChild(link);
  }
  void import("./BookingSection");
}

/** What stands where the calendar will be, until the visitor opens it. */
function CalendarFacade({ onOpen }: { onOpen: (e: MouseEvent<HTMLAnchorElement>) => void }) {
  return (
    <div className="ld-plain flex flex-col gap-6 p-6 sm:p-8">
      <div className="flex items-center gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Calendar className="h-6 w-6" aria-hidden="true" />
        </span>
        <p className="leading-relaxed text-foreground">היומן נפתח כאן, בלי לצאת מהדף.</p>
      </div>
      <a
        href={CALENDLY_URL}
        target="_blank"
        rel="noreferrer"
        onClick={onOpen}
        className="ld-cta w-full"
      >
        <Calendar className="h-5 w-5 shrink-0" aria-hidden="true" />
        לבחירת מועד ביומן
      </a>
    </div>
  );
}

/**
 * Shown in the calendar's place for the moment between the click and the
 * embed, which is fetched ahead as the block comes near. The link for a
 * calendar that will not load is the embed's own, under it.
 */
function CalendarPlaceholder() {
  return (
    <div className="flex h-[700px] items-center justify-center rounded-sm border border-dashed border-border">
      <p className="text-muted-foreground">היומן נטען.</p>
    </div>
  );
}

const BookSection = () => {
  const { source } = useDiagnosticForm();
  const [mode, setMode] = useState<Mode>("calendar");
  // Set on the first switch only, so the block does not animate on page load.
  const [switched, setSwitched] = useState(false);
  const [showCalendly, setShowCalendly] = useState(false);
  const opened = useRef(false);
  // The tab the visitor is on, read by openCalendly without re-creating it.
  const shown = useRef<Mode>("calendar");
  const focusOnOpen = useRef(false);
  const frame = useRef<HTMLDivElement>(null);
  const anchor = useRef<HTMLDivElement>(null);

  // Opens, and counts, only when the calendar is what the block shows. A
  // visitor who chose the callback form and then taps a CTA keeps the form,
  // and no calendar open is counted, since none was displayed (30.11, from
  // the review of this change).
  const openCalendly = useCallback((trigger: "button" | "cta" | "link") => {
    if (opened.current || shown.current !== "calendar") return;
    opened.current = true;
    setShowCalendly(true);
    trackEvent("calendar_open", { trigger });
  }, []);

  // A CTA that names the call ("לתיאום שיחת התאמה") is already the click: it
  // sets the source and scrolls here, so the calendar opens without a second
  // tap. So does a link that lands on #book, from another page or a message.
  useEffect(() => {
    if (source) openCalendly("cta");
  }, [source, openCalendly]);

  useEffect(() => {
    const fromLink = () => {
      if (/^#(book|diagnostic-form)$/.test(window.location.hash)) openCalendly("link");
    };
    fromLink();
    window.addEventListener("hashchange", fromLink);
    return () => window.removeEventListener("hashchange", fromLink);
  }, [openCalendly]);

  // Opened by its own button, the button is gone, so focus moves to the
  // calendar instead of falling back to the top of the page.
  useEffect(() => {
    if (showCalendly && focusOnOpen.current) frame.current?.focus({ preventScroll: true });
  }, [showCalendly]);

  const onFacade = (e: MouseEvent<HTMLAnchorElement>) => {
    // A new-window click (ctrl, cmd, shift, middle button) keeps the
    // browser's own behaviour: the calendar in a new window.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    focusOnOpen.current = true;
    openCalendly("button");
  };

  useEffect(() => {
    const el = anchor.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          warmCalendly();
          io.disconnect();
        }
      },
      { rootMargin: "800px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const choose = (next: Mode) => {
    shown.current = next;
    setMode(next);
    setSwitched(true);
    trackEvent("book_mode", { mode: next });
  };

  const tab = (value: Mode, label: string) => (
    <button
      type="button"
      aria-pressed={mode === value}
      onClick={() => choose(value)}
      className={`flex-1 rounded-sm px-4 py-3 text-sm font-bold transition-[color] duration-[220ms] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
        mode === value
          ? "bg-primary/10 text-primary"
          : "text-muted-foreground hover:bg-foreground/[0.05] hover:text-foreground"
      }`}
    >
      {label}
    </button>
  );

  return (
    <section
      id="book"
      dir="rtl"
      aria-labelledby="book-title"
      className="ld-section ld-desk scroll-mt-14"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="max-w-2xl">
          <SectionHead label="הצעד הבא" />
          <h2 id="book-title" className="cor-title mt-4 text-foreground">
            שיחת התאמה של 30 דקות
          </h2>
        </div>

        {/* On a phone the calendar comes straight after the heading: a
            visitor who tapped a CTA should land on the thing she tapped for,
            not on four paragraphs about it. */}
        <div className="mt-10 grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div className="order-2 lg:order-1">
            <p className="font-heading text-lg font-black text-foreground">
              מה קורה בשלושים הדקות
            </p>
            {/* One line per step, in order; no "תחנה N" label over each (2.10). */}
            <ol className="mt-4 list-inside list-decimal space-y-3 leading-relaxed text-foreground marker:font-bold marker:text-muted-foreground">
              {STATIONS.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>

            {/* What the half hour was like, in the words of someone who had
              one, with no name (clients.ts, firstCallWords). It answers the
              question a reader has before booking a free call: is it worth
              the time, or is it a pitch. */}
            <figure className="mt-8 border-t border-border pt-5">
              <blockquote className="text-lg font-medium leading-relaxed text-foreground">
                ״{firstCallWords.join(" … ")}״
              </blockquote>
              <figcaption className="mt-2 text-sm text-muted-foreground">
                מהדקות האחרונות של שיחה איתי, מילה במילה מההקלטה
              </figcaption>
            </figure>

            {/* The ICP node's screening question, handed over as preparation. A
              sharp, owned answer means the reader does not need the programme;
              a long or generic one is what the call is for. It also sets the
              call's genre before it starts: a fit check, not free advice. */}
          <div className="mt-8 ld-plain p-5">
            <p className="text-xs font-bold text-primary">
              שאלה אחת להביא לשיחה
            </p>
            <p className="mt-2 text-lg font-bold leading-normal text-foreground">
              אם מישהו אחר נותן בדיוק את אותו שירות, למה שיבחרו בכם?
            </p>
          </div>

          <SpotsLeft className="mt-8 text-sm text-muted-foreground" />
          </div>

          <div ref={anchor} className="order-1 lg:order-2">
            <a
              href={whatsappUrl("he", "business")}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackCtaClick("whatsapp_sentence_book")}
              className="ld-plain group mb-2 flex items-center gap-4 p-4 transition-colors hover:border-primary/60"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <WhatsAppIcon className="h-6 w-6" />
              </span>
              <span className="min-w-0 flex-1 leading-relaxed">
                <span className="block font-bold text-foreground">
                  שלחו לי בוואטסאפ משפט אחד: מה אתם מוכרים, ולמי.
                </span>
                <span className="block text-sm text-muted-foreground">
                  אחזור אליכם {replyWhen()} עם הדבר הראשון שהייתי משנה.
                </span>
              </span>
              <ArrowLeft
                className="h-5 w-5 shrink-0 text-primary transition-transform group-hover:-translate-x-1"
                aria-hidden="true"
              />
              <span className="sr-only"> (נפתח בוואטסאפ)</span>
            </a>
            <p className="mb-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
              <span dir="ltr" className="whitespace-nowrap text-foreground">{WHATSAPP_DISPLAY}</span>
              <CopyNumber value={WHATSAPP_DISPLAY} />
              <span className="w-full">אני זמין בימים א׳ עד ה׳, בין 9:00 ל-19:00.</span>
            </p>
            <p className="mb-2 text-sm text-muted-foreground">או לקבוע ישר:</p>
            <div
              role="group"
              aria-label="איך לקבוע"
              className="mb-4 flex gap-1 rounded-sm border border-border bg-card p-1"
            >
              {tab("calendar", "לבחור מועד ביומן")}
              {tab("form", "שארז יחזור אליי")}
            </div>

            <div key={mode} className={switched ? "ld-in" : undefined}>
              {mode === "calendar" && (
                <div className="mb-3 flex items-center gap-3">
                  <img
                    src={portrait}
                    alt=""
                    width={48}
                    height={48}
                    loading="lazy"
                    decoding="async"
                    className="h-12 w-12 shrink-0 rounded-full border border-border object-cover"
                  />
                  <div className="leading-normal">
                    <p className="font-bold text-foreground">שיחת התאמה עם ארז טל-שיר</p>
                    <p className="text-sm text-muted-foreground">
                      השיחה נמשכת 30 דקות. בוחרים יום ושעה, והאישור מגיע במייל.
                    </p>
                    <p className="mt-1 text-sm text-foreground">
                      בשיחה אני שואל שתי שאלות: יש לכם כבר לקוחות? ויש משהו שאתם עושים אחרת, גם אם עוד לא ניסחתם אותו?
                    </p>
                  </div>
                </div>
              )}

              {mode === "calendar" ? (
                showCalendly ? (
                  <div ref={frame} tabIndex={-1} className="ld-in outline-none">
                    <Suspense fallback={<CalendarPlaceholder />}>
                      <BookingSection
                        visible
                        surface="book_section"
                        source={source}
                      />
                    </Suspense>
                  </div>
                ) : (
                  <CalendarFacade onOpen={onFacade} />
                )
              ) : (
                <Suspense
                  fallback={<div className="h-[640px]" aria-hidden="true" />}
                >
                  <DiagnosticFormSection embedded />
                </Suspense>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default BookSection;
