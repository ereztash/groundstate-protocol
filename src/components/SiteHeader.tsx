import { useEffect, useState, type MouseEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { NavLink } from "@/components/NavLink";
import { trackCtaClick } from "@/lib/analytics";
import { useOptionalDiagnosticForm } from "@/components/landing/DiagnosticFormProvider";
import { CorMark } from "@/components/brand/CorMark";
import { WhatsAppIcon } from "@/components/brand/SocialIcons";
import ThemeToggle from "@/components/ThemeToggle";
import WebinarStrip from "@/components/WebinarStrip";
import { WHATSAPP_DISPLAY, whatsappUrl, type Lang } from "@/lib/contact";

/**
 * The one site-wide top bar, used by every page (replacing the per-page
 * headers). Paper with an ink rule since 2026-09-29, so the page reads as one
 * printed sheet from the first pixel rather than a dark app frame around it.
 *
 * Wayfinding without leaking conversion: the nav points only to owned content
 * (protocol / insights / about) that builds trust, and the copper CTA stays the
 * visually dominant action. On the landing route the CTA scrolls to the form
 * in-page; everywhere else it deep-links to /#book (Landing scrolls to the hash
 * on mount). Nav collapses into an accessible disclosure menu on
 * mobile; the CTA stays visible at every width.
 *
 * The reader's dark-mode switch sits beside the CTA on wide screens. On a
 * phone there is no room for it in the bar (logo, CTA and menu already fill
 * 360px), so it lives in the menu, with WhatsApp (2026-10-01).
 *
 * `lang="en"` is the header of the English pages: the same nav in English
 * (3.12, every public page has an English version), the CTA goes to the
 * English home page's #book, and the language link points back to Hebrew. The
 * Hebrew header links to English the same way. The language link goes to the
 * same page in the other language where the page passes `otherTo` (an
 * article, or a page in both languages), and to the other home page otherwise.
 */

const NAV = [
  // The five questions (2026-11-26): the one page that gives something before
  // any contact, so it sits first, before the pages that explain.
  { to: "/bidul/", label: "חמש השאלות" },
  { to: "/protocol/", label: "הפרוטוקול" },
  { to: "/insights/", label: "תובנות" },
  { to: "/about/", label: "אודות" },
];

/** The same nav in English (3.12). */
const NAV_EN = [
  { to: "/en/bidul/", label: "Five questions" },
  { to: "/en/protocol/", label: "Protocol" },
  { to: "/en/insights/", label: "Articles" },
  { to: "/en/about/", label: "About" },
];

const T = {
  he: {
    home: "COR-SYS, לעמוד הבית",
    homeTo: "/",
    cta: "שיחת התאמה, 30 דקות",
    open: "פתיחת תפריט",
    close: "סגירת תפריט",
    whatsapp: "וואטסאפ",
    opensWhatsapp: " (נפתח בוואטסאפ)",
    other: { to: "/en/", label: "English", lang: "en" },
  },
  en: {
    home: "COR-SYS, home",
    homeTo: "/en/",
    cta: "Fit call, 30 min",
    open: "Open menu",
    close: "Close menu",
    whatsapp: "WhatsApp",
    opensWhatsapp: " (opens WhatsApp)",
    other: { to: "/", label: "עברית", lang: "he" },
  },
} as const;

const SiteHeader = ({ lang = "he", otherTo }: { lang?: Lang; otherTo?: string }) => {
  const t = T[lang];
  const nav = lang === "he" ? NAV : NAV_EN;
  const { pathname } = useLocation();
  const other = { ...t.other, to: otherTo ?? t.other.to };
  const isLanding = pathname === "/";
  // On the English home page the CTA scrolls to its own form; on an English
  // article it is a full load of /en/#book, which the browser lands on the
  // prerendered section by itself.
  const isLandingEn = pathname === "/en" || pathname === "/en/";
  const [open, setOpen] = useState(false);
  // Null on every route except the landing page — this header ships site-wide,
  // but only the landing page mounts the form provider.
  const form = useOptionalDiagnosticForm();

  // Phones: leaves on scroll down, returns on scroll up (kept by blind A/B, 2.10).
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      // Phones only: there the bottom bar carries the booking button.
      if (!window.matchMedia("(max-width: 767px)").matches) {
        setHidden(false);
        return;
      }
      const y = window.scrollY;
      if (Math.abs(y - last) < 8) return;
      setHidden(y > last && y > 120);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // One full button on a screen (30.12): while a booking button of the page
  // itself is in view, the bar's is an outline; once it scrolls away, the bar's
  // fills again. The three pages that open on such a button start quiet, so the
  // prerendered bar is already right.
  const [quiet, setQuiet] = useState(isLanding || isLandingEn || /\/protocol\/?$/.test(pathname));
  useEffect(() => {
    const look = () =>
      setQuiet(
        [...document.querySelectorAll("main .ld-cta")].some((b) => {
          const r = b.getBoundingClientRect();
          return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight;
        }),
      );
    look();
    window.addEventListener("scroll", look, { passive: true });
    window.addEventListener("resize", look);
    return () => {
      window.removeEventListener("scroll", look);
      window.removeEventListener("resize", look);
    };
  }, [pathname]);
  const ctaClass = `ld-cta cor-head-cta !min-h-0 h-9 !px-3.5 !text-sm md:!px-4 ${quiet ? "ld-cta--quiet" : ""}`;

  // Close the mobile menu whenever the route changes.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const onCta = (e: MouseEvent) => {
    trackCtaClick("header_diagnostic");
    setOpen(false);
    if (isLanding && form) {
      e.preventDefault();
      // Routed through the provider so the lead records that the header CTA
      // brought it in, rather than arriving as an anonymous direct hit.
      form.requestForm("header");
    }
  };

  // Keyboard focus on a link in the bar brings the bar back: on a phone it
  // has slid away on scroll down, and the focused link sat off-screen
  // (measured 5.12: 18 tab stops on five pages at 390, 0 with this).
  return (
    <>
    <header
      onFocus={() => setHidden(false)}
      className={`fixed inset-x-0 top-0 z-40 border-b border-foreground/10 bg-background/95 backdrop-blur-md transition-transform duration-[320ms] ${
        hidden && !open ? "-translate-y-full" : ""
      }`}
    >
      <div
        dir={lang === "en" ? "ltr" : "rtl"}
        className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3 sm:px-6"
      >
        {/* Under 390px the name, its mark and the CTA need 340px and the bar has
            320 (at 360) to 335 (at 375): the name broke into "COR-" over "SYS"
            and the CTA into two lines (measured 5.12). There the mark gives up
            its strokes and keeps the copper point: hiding it whole left four
            pages with no copper on the first screen at 360. The English CTA is
            shorter and the whole mark fits there, so it stays. */}
        <Link
          to={t.homeTo}
          className={`flex items-center gap-2.5 whitespace-nowrap font-heading text-lg font-black tracking-tight text-foreground outline-none ${
            lang === "en" ? "" : "max-[389px]:gap-1"
          }`}
          aria-label={t.home}
        >
          COR-SYS
          <CorMark className={`h-4 w-[43px] ${lang === "en" ? "" : "max-[389px]:hidden"}`} />
          {lang !== "en" && <CorMark point className="hidden h-4 w-2.5 max-[389px]:block" />}
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className="ld-nav text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
              activeClassName="text-foreground"
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to={other.to}
            lang={other.lang}
            hrefLang={other.lang}
            className="hidden px-1 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground md:inline"
          >
            {other.label}
          </Link>
          <ThemeToggle lang={lang} className="hidden h-9 w-9 justify-center md:inline-flex" />
          {lang === "en" ? (
            <a
              href={isLandingEn ? "#book" : "/en/#book"}
              onClick={() => trackCtaClick("en_header_book")}
              className={ctaClass}
            >
              {t.cta}
            </a>
          ) : (
            /* Off-landing this is a real navigation, so the source rides the
               query string — Landing reads it into the provider on mount. */
            <Link
              to="/?src=header#book"
              onClick={onCta}
              className={ctaClass}
            >
              {t.cta}
            </Link>
          )}
          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground md:hidden"
            aria-label={open ? t.close : t.open}
            aria-expanded={open}
            aria-controls="site-nav-mobile"
            onClick={() => setOpen((v) => !v)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              {open ? (
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="site-nav-mobile"
          dir={lang === "en" ? "ltr" : "rtl"}
          className="ld-in border-t border-foreground/10 bg-background px-5 py-2 md:hidden"
        >
          <ul className="flex flex-col">
            {nav.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className="block rounded-sm px-2 py-3 text-sm font-semibold text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground"
                  activeClassName="text-foreground"
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
            <li>
              <Link
                to={other.to}
                lang={other.lang}
                hrefLang={other.lang}
                onClick={() => setOpen(false)}
                className="block rounded-sm px-2 py-3 text-sm font-semibold text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground"
              >
                {other.label}
              </Link>
            </li>
          </ul>
          <div className="flex items-center justify-between gap-4 border-t border-foreground/10 px-2 py-3">
            <a
              href={whatsappUrl(lang)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackCtaClick("whatsapp_menu")}
              className="inline-flex items-center gap-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
            >
              <WhatsAppIcon className="h-[18px] w-[18px]" />
              {t.whatsapp} <span dir="ltr" className="whitespace-nowrap">{WHATSAPP_DISPLAY}</span>
              <span className="sr-only">{t.opensWhatsapp}</span>
            </a>
            <ThemeToggle lang={lang} withLabel className="py-1" />
          </div>
        </nav>
      )}
    </header>
    {lang === "he" && <WebinarStrip />}
    </>
  );
};

export default SiteHeader;
