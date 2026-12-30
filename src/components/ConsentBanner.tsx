import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { getConsent, setConsent } from "@/lib/consent";
import { initAnalytics } from "@/lib/analytics";
import { initClarity } from "@/lib/clarity";

/**
 * The banner speaks the page's language: English on every /en route, with the
 * link to the English policy (3.12, /en/privacy).
 */
// [region label, text, policy link, decline, accept]. Positional to keep the
// initial bundle at its ceiling.
const COPY = {
  he: [
    "הסכמה לשימוש בכלי ניתוח",
    "אני משתמש בכלי ניתוח (Google Analytics, Microsoft Clarity) כדי לשפר את האתר, הם נטענים רק לאחר אישור.",
    "מדיניות הפרטיות",
    "דחייה",
    "אישור",
  ],
  en: [
    "Consent to analytics tools",
    "I use analytics tools (Google Analytics, Microsoft Clarity) to improve the site. They load only after you accept.",
    "Privacy policy",
    "Decline",
    "Accept",
  ],
} as const;

// While the banner is up it covers the bottom of the viewport. Telling the
// browser so keeps a keyboard user's next focus in the part they can see
// (WCAG 2.2 2.4.11; measured 5.12: 9 links hidden under it on the home page at
// 390px and 3 at 1440px, none with this). Cleared when the banner closes.
const keepFocusClear = (el: HTMLDivElement | null) => {
  document.documentElement.style.scrollPaddingBottom = el ? `${el.offsetHeight}px` : "";
};

/**
 * Privacy-by-default consent gate. Analytics + session recording (GA4,
 * Microsoft Clarity) do NOT load until the visitor accepts here — on
 * accept we init them immediately so no reload is needed. The choice is
 * remembered in localStorage so the banner shows only once.
 */
const ConsentBanner = () => {
  const [show, setShow] = useState(false);
  const { pathname } = useLocation();
  const en = pathname === "/en" || pathname.startsWith("/en/");
  const [region, text, policy, reject, accept] = COPY[en ? "en" : "he"];

  useEffect(() => {
    if (getConsent() !== null) return;

    let observer: IntersectionObserver | undefined;
    let timer: number | undefined;
    let tries = 0;

    const look = () => {
      const hero = document.getElementById("hero");
      if (!hero) {
        // Routes without a hero (about, insights, privacy) have nothing above
        // the fold for the banner to bury, so ask straight away. But a lazy
        // page (the five-questions page, /en) has not rendered yet when this
        // first runs, so wait for its <main> before deciding there is no hero
        // (5.12: on /bidul the banner covered the button for that reason).
        if (document.querySelector("main") || ++tries > 20) setShow(true);
        else timer = window.setTimeout(look, 100);
        return;
      }

      // The hero's primary CTA sits ~570px down the page. A bottom-anchored
      // banner is ~150px tall, so on a 667px viewport (iPhone SE/8, and laptops
      // once browser chrome is subtracted) it covers that button outright on the
      // very first visit. Hold the banner back until the hero has scrolled out of
      // view: nothing tracks before consent either way, so deferring the ask
      // costs no privacy and keeps the one conversion element unobstructed.
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) return;
          setShow(true);
          observer?.disconnect();
        },
        { threshold: 0 },
      );
      observer.observe(hero);
    };
    look();

    return () => {
      window.clearTimeout(timer);
      observer?.disconnect();
    };
  }, []);

  // The phone's sticky bar no longer waits for an answer here (5.12): whoever
  // ignored the banner never saw the ask. It sits on top of the banner instead,
  // raised by the banner's height, and drops back to the bottom once it closes.
  useEffect(() => {
    const el = show ? document.getElementById("consent-banner") : null;
    document.documentElement.style.setProperty("--consent-h", el ? `${el.offsetHeight}px` : "0px");
  }, [show]);

  const decide = (granted: boolean) => {
    setConsent(granted ? "granted" : "denied");
    if (granted) {
      initAnalytics();
      initClarity();
    }
    setShow(false);
    // The floating WhatsApp button waits for this before it appears.
    window.dispatchEvent(new Event("cor:consent-decided"));
  };

  if (!show) return null;

  return (
    <div
      ref={keepFocusClear}
      dir={en ? "ltr" : "rtl"}
      lang={en ? "en" : "he"}
      role="region"
      aria-label={region}
      id="consent-banner"
      className="fixed inset-x-0 bottom-0 z-[60] border-t border-border bg-background/95 px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-relaxed text-foreground">
          {text}{" "}
          <Link to={en ? "/en/privacy/" : "/privacy/"} className="text-link">
            {policy}
          </Link>
          .
        </p>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => decide(false)}
            className="cta-ghost inline-flex h-10 items-center justify-center rounded-md px-4 text-sm"
          >
            {reject}
          </button>
          <button
            type="button"
            onClick={() => decide(true)}
            // Same weight as declining (30.12): the filled button on a screen is
            // the page's own, and neither answer is pushed.
            className="cta-ghost inline-flex h-10 items-center justify-center rounded-md px-4 text-sm"
          >
            {accept}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConsentBanner;
