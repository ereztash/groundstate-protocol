import { lazy, Suspense, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CorMark, CorSeal } from "@/components/brand/CorMark";
import { usePublicUrl } from "@/hooks/usePublicUrl";
import { LinkedInIcon, WhatsAppIcon } from "@/components/brand/SocialIcons";
import { LINKEDIN_URL, WHATSAPP_DISPLAY, whatsappUrl, type Lang } from "@/lib/contact";

/**
 * The one site-wide footer, used by every page (replacing the divergent
 * per-page footers). Charcoal, the brand's SYS surface, so the page ends on a
 * closed back cover with the seal on it. Colors are hard-coded to the cor-brand
 * palette (not theme tokens) so it renders identically wherever it's dropped,
 * regardless of an ancestor band. Measured on charcoal: clinical 15.0:1,
 * mist #D2D0DB 11.0:1 (APCA Lc 77; the pilot found #ABA9B8, Lc 55, hard to read).
 * Landing-section links are deep links (/#…) so they work from any page
 * (Landing scrolls to the hash on mount).
 *
 * `lang="en"` is the footer of the English pages, with the same links in
 * English (3.12, every public page has an English version). The language
 * link goes to `otherTo`, the same page in the other language, where the page
 * passes it.
 */

const WeeklyQuestion = lazy(() => import("@/components/WeeklyQuestion"));

/**
 * The sign up to the weekly question (23.12, Erez asked for it on the site).
 * At the end of the page, for a reader who is not ready to pick a time. It
 * loads after the page and stays out of the prerendered HTML, as in
 * CoherenceVisual: the landing page is hydrated, and a lazy part inside it
 * would not match. The wrapper holds the place and the #weekly address.
 */
const WeeklySlot = () => {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if ((window as unknown as { __PRERENDER__?: boolean }).__PRERENDER__) return;
    setReady(true);
  }, []);
  return (
    <div id="weekly" className="mb-10 min-h-80 border-b border-[#3A3A52] pb-8 sm:min-h-56">
      {ready && (
        <Suspense fallback={null}>
          <WeeklyQuestion />
        </Suspense>
      )}
    </div>
  );
};

type FooterLink = { to: string; label: string; lang?: string };

const LINKS: Record<Lang, FooterLink[]> = {
  he: [
    { to: "/bidul/", label: "חמש השאלות" },
    { to: "/protocol/", label: "הפרוטוקול" },
    { to: "/insights/", label: "תובנות" },
    { to: "/about/", label: "אודות" },
    { to: "/#price", label: "תמחור" },
    { to: "/#faq", label: "שאלות" },
    { to: "/privacy/", label: "פרטיות" },
    { to: "/accessibility/", label: "נגישות" },
    { to: "/en/", label: "English", lang: "en" },
  ],
  en: [
    { to: "/en/bidul/", label: "Five questions" },
    { to: "/en/protocol/", label: "Protocol" },
    { to: "/en/insights/", label: "Articles" },
    { to: "/en/about/", label: "About" },
    { to: "/en/#price", label: "Pricing" },
    { to: "/en/#faq", label: "Questions" },
    { to: "/en/privacy/", label: "Privacy" },
    { to: "/en/accessibility/", label: "Accessibility" },
    { to: "/", label: "עברית", lang: "he" },
  ],
};

const T = {
  he: {
    name: "ארז טל-שיר",
    role: "עובד סוציאלי טכנולוגי. יועץ עסקי לעצמאים.",
    linkedin: "לינקדאין",
    opensWhatsapp: " (וואטסאפ, נפתח בחלון חדש)",
    opensNew: " (נפתח בחלון חדש)",
    nav: "ניווט תחתון",
  },
  en: {
    name: "Erez Tal-Shir",
    role: "Social worker and technologist. Business consultant for freelancers.",
    linkedin: "LinkedIn",
    opensWhatsapp: " (WhatsApp, opens in a new window)",
    opensNew: " (opens in a new window)",
    nav: "Footer",
  },
} as const;

/**
 * `callLine={false}` drops the free-call line above the footer. A door page
 * (2026-11-23) closes on one small step and carries no word on payment, since
 * the fear of paying for help is its own barrier in the map of the sprint buyer.
 * The weekly question goes with it, so the small step stays the only one.
 */
const SiteFooter = ({
  lang = "he",
  callLine = true,
  otherTo,
}: {
  lang?: Lang;
  callLine?: boolean;
  /** The same page in the other language (as in SiteHeader). */
  otherTo?: string;
}) => {
  const t = T[lang];
  const pub = usePublicUrl();
  return (
    <footer
      dir={lang === "en" ? "ltr" : "rtl"}
      className="border-t border-[#3A3A52] bg-[#1C1C2E] text-[#F5F2ED]"
    >
      <div className="mx-auto max-w-6xl px-6 py-12">
        {lang === "he" && callLine && (
          <p className="mb-10 border-b border-[#3A3A52] pb-8 text-lg leading-relaxed">
            שיחת ההתאמה נמשכת 30 דקות.{" "}
            <a href="/#book" className="whitespace-nowrap font-bold underline decoration-[#F5F2ED]/40 underline-offset-4 hover:decoration-[#F5F2ED]">
              לבחור מועד
            </a>
          </p>
        )}
        {lang === "he" && callLine && <WeeklySlot />}
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="space-y-1.5">
            <p className="flex items-center gap-2.5 font-heading text-lg font-black">
              {t.name}
              <CorMark className="h-[14px] w-[38px]" />
            </p>
            <p className="text-xs leading-relaxed text-[#D2D0DB]">{t.role}</p>
            <p className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-sm">
              <a
                href={whatsappUrl(lang)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[#D2D0DB] transition-colors hover:text-[#F5F2ED]"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span dir="ltr" className="whitespace-nowrap">{WHATSAPP_DISPLAY}</span>
                <span className="sr-only">{t.opensWhatsapp}</span>
              </a>
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[#D2D0DB] transition-colors hover:text-[#F5F2ED]"
              >
                <LinkedInIcon className="h-4 w-4" />
                {t.linkedin}
                <span className="sr-only">{t.opensNew}</span>
              </a>
            </p>
          </div>

          {lang === "he" && (
            <figure className="hidden items-center gap-3 md:flex">
              <img
                src={pub(`${import.meta.env.BASE_URL}media/wa-qr.svg`)}
                alt="קוד QR שפותח שיחת וואטסאפ איתי"
                width={72}
                height={72}
                loading="lazy"
                className="h-[72px] w-[72px] rounded-sm"
              />
              <figcaption className="text-xs leading-relaxed text-[#D2D0DB]">
                סרקו מהטלפון
                <br />
                ותמשיכו בוואטסאפ
              </figcaption>
            </figure>
          )}

          <nav
            aria-label={t.nav}
            className="grid grid-cols-2 gap-x-10 gap-y-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-x-7"
          >
            {LINKS[lang].map((l) => (
              <Link
                key={l.to}
                to={l.lang && otherTo ? otherTo : l.to}
                lang={l.lang}
                hrefLang={l.lang}
                className="text-sm text-[#D2D0DB] transition-colors hover:text-[#F5F2ED]"
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-10 flex flex-col items-center gap-4 border-t border-[#3A3A52] pt-8 text-center text-xs text-[#D2D0DB]">
          <CorSeal id="cor-seal-footer" className="h-16 w-16 text-[#B3D6D2]" />
          © {t.name}, COR-SYS 2026
        </div>
      </div>
    </footer>
  );
};

export default SiteFooter;
