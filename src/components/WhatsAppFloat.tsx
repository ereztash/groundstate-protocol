import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { trackCtaClick } from "@/lib/analytics";
import { getConsent } from "@/lib/consent";
import { whatsappUrl, type Lang } from "@/lib/contact";
import { WhatsAppIcon } from "@/components/brand/SocialIcons";

const LABEL: Record<Lang, string> = {
  he: "כתבו לי בוואטסאפ",
  en: "Message me on WhatsApp",
};

/**
 * The floating WhatsApp button, from 1280px up only, in the corner where the
 * line ends (left in Hebrew, right in English; `end-6` follows the page's
 * direction). Phones get WhatsApp inside the sticky booking bar on the landing
 * page and in the header menu everywhere else, so nothing floats over the bar.
 *
 * Until 26.11.2026 it waited for the consent banner to be answered, so the
 * visitors who never answer it, most of them, never saw it. Now it shows from
 * the start and sits above the banner (bottom-24 clears the banner's one row on
 * wide screens) until a choice is made, then drops to the corner. Ink, not
 * WhatsApp green: the glyph is recognisable on its own, and the page keeps one
 * colour accent. Since 29.11 it is a light 48px chip with a hairline and a
 * soft shadow, not a second dark button: the page has one dark button (the
 * booking CTA), and this one only has to be findable. Below 1280px the content
 * column reaches the corner, and it covered 16 to 26 headings, quotes and
 * buttons while scrolling the home page at 800 and 1024 (measured 29.11); there
 * WhatsApp stays in the booking section and the footer. On the English home page it speaks English and opens the chat
 * with an English first message.
 */
const WhatsAppFloat = () => {
  const { pathname } = useLocation();
  const lang: Lang = /^\/en(\/|$)/.test(pathname) ? "en" : "he";
  const [consentPending, setConsentPending] = useState(true);

  useEffect(() => {
    setConsentPending(getConsent() === null);
    const onConsent = () => setConsentPending(false);
    window.addEventListener("cor:consent-decided", onConsent);
    return () => window.removeEventListener("cor:consent-decided", onConsent);
  }, []);

  // Its own small landmark: content outside every landmark is skipped by
  // screen-reader region navigation (axe "region").
  return (
    <aside
      aria-label="WhatsApp"
      className={`fixed end-6 z-40 hidden xl:block ${consentPending ? "bottom-24" : "bottom-6"}`}
    >
      <a
        href={whatsappUrl(lang)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackCtaClick("whatsapp_float")}
        aria-label={LABEL[lang]}
        title={LABEL[lang]}
        className="cor-wa-float inline-flex h-12 w-12 items-center justify-center rounded-full border border-foreground/15 bg-card text-foreground"
      >
        <WhatsAppIcon className="h-6 w-6" />
      </a>
    </aside>
  );
};

export default WhatsAppFloat;
