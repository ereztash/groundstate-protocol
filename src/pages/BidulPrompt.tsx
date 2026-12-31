import { useState } from "react";
import { Link } from "react-router-dom";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import SectionHead from "@/components/landing/SectionHead";
import { WhatsAppIcon } from "@/components/brand/SocialIcons";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { otherOf, pairOf, usePageLanguage } from "@/hooks/useHomeLanguage";
import { usePublicUrl } from "@/hooks/usePublicUrl";
import { trackCtaClick, trackEvent } from "@/lib/analytics";
import { BACK_TO_ASKING, SKIP, bidulPrompt } from "@/lib/bidulPrompt";
import { whatsappUrl } from "@/lib/contact";
import { replyWhen } from "@/lib/replyPromise";
import "@/components/worksheet.css";
import "./bidul.css";

/**
 * The five questions as a text to paste into a chat (31.12.2026).
 *
 * /bidul asks the questions on the page. A reader who already works inside a
 * chat gets the same questions here, as one text: the chat asks them one at a
 * time and writes nothing for the reader. The first screen is the text itself
 * and the one button that copies it; nothing is filled in on this page.
 *
 * The page says what the text was checked against and what it was not: four
 * conversations with Claude's models, none with the other chats.
 *
 * In English at /en/bidul/prompt (BidulPromptEn.tsx), with its own text and
 * its own four conversations.
 */
const SITE_ORIGIN = "https://corsys.co.il";
const PATH = "/bidul/prompt";
const PROMPT = bidulPrompt();
const portrait = `${import.meta.env.BASE_URL}portrait.webp`;

// The trail Google shows in place of a bare address: home, the five questions, this page.
const breadcrumbLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "בית", item: `${SITE_ORIGIN}/` },
    { "@type": "ListItem", position: 2, name: "חמש השאלות", item: `${SITE_ORIGIN}/bidul/` },
    { "@type": "ListItem", position: 3, name: "הנוסח לצ'אט", item: `${SITE_ORIGIN}${PATH}/` },
  ],
};

const STEPS = [
  {
    title: "הוא שואל שאלה אחת, ומחכה",
    text: `שאלה בכל הודעה, לפי הסדר. על הראשונה אפשר לענות "${SKIP}".`,
  },
  {
    title: "הוא מצטט מילה שכל מתחרה היה כותב",
    text: 'אם כתבתם מילה כמו "מקצועי" או "יחס אישי", הוא שואל פעם אחת מה היא אומרת אצלכם, בדוגמה אחת.',
  },
  {
    title: "הוא מחזיר דף אחד, במילים שלכם",
    text: "המשפט שכתבתם בראש, התשובות מתחתיו, ושורה אחת בסוף: להקריא את המשפט לאדם אחד שמכיר את העבודה שלכם.",
  },
];

type Place = "top" | "bottom";

const BidulPrompt = () => {
  useDocumentMeta({
    title: "פרומפט לבידול עסקי: חמש שאלות לצ'אט | COR-SYS",
    description:
      "נוסח (פרומפט) להדבקה ב-ChatGPT, ב-Claude או ב-Gemini. הצ'אט שואל אתכם את חמש שאלות הבידול שלי, אחת אחת, ולא מנסח בשבילכם אף מילה.",
    path: PATH,
    ogTitle: "חמש שאלות הבידול, כנוסח לצ'אט",
    ogDescription: "מדביקים בצ'אט, והוא רק שואל. בסוף יש דף אחד במילים שלכם.",
  });

  const pair = pairOf("bidul/prompt");
  usePageLanguage("he", pair);

  const pub = usePublicUrl();
  const [copied, setCopied] = useState<{ at: Place; ok: boolean } | null>(null);

  const onCopy = async (at: Place) => {
    trackEvent("bidul_prompt_copy");
    try {
      await navigator.clipboard.writeText(PROMPT);
      setCopied({ at, ok: true });
    } catch {
      setCopied({ at, ok: false });
    }
  };

  // The line is on the page before anything is copied, so a screen reader
  // hears it change; until then it takes no room beside the button.
  const status = (at: Place) => (
    <p
      role="status"
      className={
        copied?.at === at ? "text-sm font-medium leading-relaxed text-foreground" : "sr-only"
      }
    >
      {copied?.at === at &&
        (copied.ok
          ? "הנוסח הועתק. עכשיו פותחים צ'אט חדש, מדביקים ושולחים."
          : "ההעתקה לא הצליחה. אפשר לסמן את הנוסח ולהעתיק אותו ביד.")}
    </p>
  );

  return (
    <div className="bd-page ld-paper min-h-screen overflow-x-clip text-foreground">
      <a href="#prompt-main" className="skip-to-content">
        דילוג לתוכן
      </a>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <SiteHeader otherTo={otherOf(pair, "he")} />

      <main id="prompt-main" dir="rtl">
        {/* First screen: who is asking, what the text does, and the one button.
            The text itself stands beside it, whole, so a reader sees what goes
            into the chat before copying it. id="hero" is on the words and the
            button only: it holds the consent banner back while they are on
            screen, and the text below is long. */}
        <section aria-labelledby="prompt-title" className="relative pt-24 pb-14 md:pt-32 md:pb-20">
          <div className="mx-auto grid max-w-6xl items-start gap-10 px-4 sm:px-6 bd-cols-b md:gap-14">
            <div id="hero" className="bp-stick">
              <div className="flex items-center gap-4">
                <img
                  src={pub(portrait)}
                  alt="תמונת פורטרט: גבר במעיל כהה וחולצה לבנה, מבט ישיר למצלמה, רקע ירוק זית."
                  width={48}
                  height={48}
                  loading="eager"
                  decoding="async"
                  className="h-12 w-12 shrink-0 rounded-full border border-border object-cover"
                />
                <p className="text-sm leading-normal">
                  <span className="block font-bold text-foreground">ארז טל-שיר</span>
                  <span className="text-muted-foreground">
                    עובד סוציאלי טכנולוגי, יועץ עסקי לעצמאים
                  </span>
                </p>
              </div>

              <p className="cor-overline-he mt-8 !text-base">פרומפט לבידול עסקי, חמש שאלות לצ'אט</p>

              <h1 id="prompt-title" className="cor-display mt-6 text-foreground">
                חמש השאלות שלי, בצ'אט שלכם
                <span className="cor-point">.</span>
              </h1>

              <p className="cor-body-lg mt-6 max-w-xl font-medium text-foreground">
                מדביקים את הנוסח בצ'אט, והוא שואל אתכם את השאלות שאני שואל
                עצמאים כשאנחנו מחפשים את הבידול שלהם: אחת אחת, בסדר שלי, ובלי
                לנסח בשבילכם אף מילה. בסוף הוא מחזיר דף אחד: המשפט שלכם בראש,
                והתשובות שלכם מתחתיו.
              </p>

              <div className="mt-8 flex flex-col gap-4">
                <div>
                  <button
                    type="button"
                    onClick={() => onCopy("top")}
                    aria-describedby="prompt-cta-note"
                    className="ld-cta w-full sm:w-auto"
                  >
                    להעתיק את הנוסח
                  </button>
                </div>
                {status("top")}
                <p id="prompt-cta-note" className="text-sm leading-relaxed text-muted-foreground">
                  מדביקים בצ'אט שאתם כבר משתמשים בו, למשל ChatGPT, Claude או
                  Gemini. אין כאן הרשמה, והאתר לא רואה מה שתכתבו שם.
                </p>
              </div>
            </div>

            <div className="ld-sheet p-6 sm:p-8">
              <h2 className="text-xs font-bold text-primary">הנוסח, כמו שהוא מועתק</h2>
              <pre dir="rtl" className="bp-text mt-4">
                {PROMPT}
              </pre>
              <div className="mt-6 flex flex-col gap-2 border-t border-foreground/15 pt-4 sm:flex-row sm:items-center sm:gap-6">
                <button type="button" onClick={() => onCopy("bottom")} className="bd-textbtn">
                  להעתיק את הנוסח
                </button>
                {status("bottom")}
              </div>
            </div>
          </div>
        </section>

        {/* What the chat does with it, in the three things a reader will see. */}
        <section aria-labelledby="after-title" className="ld-desk ld-section">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHead label="אחרי שמדביקים" />
            <h2 id="after-title" className="cor-title mt-6 text-foreground">
              מה קורה בצ'אט אחרי שמדביקים.
            </h2>
            <ol className="mt-8 grid gap-6 md:grid-cols-3">
              {STEPS.map((step, i) => (
                <li key={step.title} className="ld-sheet p-6">
                  <p className="text-xs font-bold text-primary">{i + 1}</p>
                  <h3 className="bd-q mt-2">{step.title}</h3>
                  <p className="mt-4 text-sm leading-relaxed text-foreground">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Why the text forbids the one thing a chat does first. The finding is
            the one /bidul gives, in the same words. */}
        <section aria-labelledby="why-title" className="ld-section">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <SectionHead label="למה רק לשאול" />
            <h2 id="why-title" className="cor-title mt-6 text-foreground">
              צ'אט יכול לכתוב לכם משפט בידול מיד. הנוסח מבקש ממנו לא לכתוב.
            </h2>
            <p className="cor-body-lg mt-6 text-foreground">
              כשמבקשים מצ'אט משפט בידול, הוא כותב אחד. הוא לא היה בפגישות
              שלכם, ולכן המשפט שלו לא בא מלקוח שהיה לכם ולא מדבר שעשיתם
              בשבילו.
            </p>
            <p className="cor-body-lg mt-4 text-foreground">
              עברתי על תמלולי הפגישות שלי, מהלך אחרי מהלך. כשעבדתי על מה
              שהלקוח אמר, הוא ניסח מחדש במילים שלו יותר מאשר כשהבאתי לו כלי
              או הסבר משלי. כשהצעתי ניסוח משלי, היו פעמים שהוא נדחה במקום.
            </p>
            <p className="cor-body-lg mt-4 text-foreground">
              בגלל זה הנוסח מבקש מהצ'אט רק לשאול. גם כשמבקשים ממנו לנסח, הוא
              אמור לענות שהמשפט צריך לצאת מהמילים שלכם.
            </p>
          </div>
        </section>

        {/* What the text cannot promise, said plainly, and the step that covers it. */}
        <section aria-labelledby="limits-title" className="ld-band-sheet ld-section">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <SectionHead label="מה הנוסח לא מבטיח" />
            <h2 id="limits-title" className="cor-title mt-6 text-foreground">
              צ'אט יכול לסטות מהנוסח, ואת מה שבין השורות הוא לא שומע.
            </h2>
            <ul className="bp-limits mt-6">
              <li>
                אם הצ'אט מתחיל לנסח בשבילכם, כותבים לו: "{BACK_TO_ASKING}"
              </li>
              <li>
                הנוסח נבדק בארבע שיחות מול המודלים של Claude. מול ChatGPT ומול
                Gemini הוא לא נבדק.
              </li>
              <li>
                מה שכותבים בצ'אט נשמר אצל מי שמפעיל אותו, לפי ההגדרות שלכם
                שם. האתר הזה לא רואה את השיחה.
              </li>
              <li>
                הנוסח מבקש מהצ'אט לא לפרש את התשובות. מה שקיצרתם, ומה שאמרתם
                רק בדרך אגב, נשאר שם בלי שמישהו שמע אותו.
              </li>
            </ul>

            <p className="cor-body-lg mt-8 text-foreground">
              שלחו לי את המשפט שיצא, ואחזיר לכם מה אני שומע בו {replyWhen()}.
            </p>
            <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
              <a
                href={whatsappUrl("he", "sentence")}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackCtaClick("whatsapp_bidul_prompt")}
                className="ld-cta w-full shrink-0 sm:w-auto"
              >
                <WhatsAppIcon className="h-5 w-5 shrink-0" />
                לשלוח לי את המשפט
                <span className="sr-only"> (נפתח בוואטסאפ)</span>
              </a>
              <p className="text-sm leading-relaxed text-muted-foreground">
                מעדיפים שהכתיבה תישאר בדפדפן שלכם?{" "}
                <Link to="/bidul/" className="ld-link">
                  אותן חמש שאלות, כדף באתר
                </Link>
                .
              </p>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter lang="he" callLine={false} otherTo={otherOf(pair, "he")} />
    </div>
  );
};

export default BidulPrompt;
