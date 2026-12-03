import { Link } from "react-router-dom";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { otherOf, pairOf, usePageLanguage } from "@/hooks/useHomeLanguage";
import { ArrowLeft, ArrowRight } from "lucide-react";

/**
 * Accessibility statement (הצהרת נגישות), added 2026-09-29.
 *
 * Every measure listed under "מה נעשה" is one that exists in this repo and can
 * be checked: the skip links, the reduced-motion handling, the captions track
 * on the video testimonial, alt text, the axe suites that run in CI. The known
 * limitations are the ones axe and a manual pass found on the live pages the
 * same day. A statement that claimed full conformance would be the kind of
 * unsupported claim the rest of the site is built to refuse.
 *
 * Whether the statutory duty applies to a business of this size is a legal
 * question for the operator; the page is right to have either way.
 */
/**
 * /en/accessibility (3.12): the same statement in English. Since the site
 * became bilingual, both versions say so, and both list the language
 * declaration on every page (usePageLanguage, serialised by prerender) among
 * the measures.
 */
const META = {
  he: {
    title: "הצהרת נגישות | COR-SYS",
    description:
      "הצהרת הנגישות של אתר COR-SYS: רמת הנגישות, מה נעשה, מגבלות ידועות, ודרכי פנייה בנושא נגישות.",
    path: "/accessibility",
  },
  en: {
    title: "Accessibility statement | COR-SYS",
    description:
      "The accessibility statement of the COR-SYS site: the level aimed for, what was done, known limitations, and how to reach me about accessibility.",
    path: "/en/accessibility",
  },
} as const;

const Accessibility = ({ lang = "he" }: { lang?: "he" | "en" }) => {
  const en = lang === "en";
  useDocumentMeta(META[lang]);
  const pair = pairOf("accessibility");
  usePageLanguage(lang, pair);

  return (
    <div dir={en ? "ltr" : "rtl"} className="min-h-screen bg-background text-foreground">
      <SiteHeader lang={lang} otherTo={otherOf(pair, lang)} />
      <main
        id="accessibility-main"
        className="mx-auto max-w-2xl px-6 pt-28 pb-16 md:pt-32 md:pb-24"
      >
        {en ? (
          <a
            href="/en/"
            className="group inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1" aria-hidden="true" />
            Back to the home page
          </a>
        ) : (
          <Link
            to="/"
            className="group inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
            חזרה לעמוד הבית
          </Link>
        )}

        {en ? <AccessibilityEn /> : <AccessibilityHe />}
      </main>
      <SiteFooter lang={lang} otherTo={otherOf(pair, lang)} />
    </div>
  );
};

const AccessibilityHe = () => (
  <>
        <h1 className="cor-title mt-6 text-foreground">הצהרת נגישות</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          עודכן לאחרונה: דצמבר 2026
        </p>

        <div className="mt-10 space-y-9 text-base leading-relaxed text-foreground">
          <section className="space-y-2">
            <h2 className="cor-subheading text-foreground">רמת הנגישות</h2>
            <p>
              האתר נבנה במטרה לעמוד בתקן הישראלי ת״י 5568, המבוסס על הנחיות
              WCAG 2.0, ברמה AA. האתר בעברית ובאנגלית: העמודים בעברית מוצגים
              מימין לשמאל, והעמודים באנגלית משמאל לימין.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="cor-subheading text-foreground">מה נעשה</h2>
            <ul className="list-disc space-y-1.5 ps-5">
              <li>קישור ״דילוג לתוכן״ בראש העמודים, לניווט מהיר במקלדת.</li>
              <li>
                כל עמוד מצהיר על השפה שלו, כך שקורא מסך מקריא אותו בשפה
                הנכונה.
              </li>
              <li>
                כיבוד הגדרת ״הפחתת תנועה״ של מערכת ההפעלה: האנימציות מצטמצמות או
                נעצרות.
              </li>
              <li>כתוביות בעברית לעדות הווידאו.</li>
              <li>טקסט חלופי לתמונות, ומבנה כותרות היררכי בכל עמוד.</li>
              <li>
                בדיקות נגישות אוטומטיות (axe) שרצות על חלק מהעמודים בכל שינוי
                בקוד.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="cor-subheading text-foreground">מגבלות ידועות</h2>
            <p>
              בבדיקה שנעשתה בספטמבר 2026 נמצאו כמה פריטים שעדיין לא עומדים בתקן
              במלואו, והם בטיפול:
            </p>
            <ul className="list-disc space-y-1.5 ps-5">
              <li>
                חלק מהתוויות הקטנות (10 עד 11 פיקסלים) בגוון נחושת, שהניגודיות
                שלהן גבולית.
              </li>
              <li>
                כפתורי הערות השוליים קטנים מ-24 פיקסלים, ולכן קשים ללחיצה במסך
                מגע.
              </li>
              <li>
                בעמוד הפרוטוקול, שלבים שעוד לא הגיעו אליהם בגלילה מוצגים בגוון
                חיוור.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="cor-subheading text-foreground">פנייה בנושא נגישות</h2>
            <p>
              נתקלתם בקושי, או במשהו שלא עובד כמו שצריך? אפשר לכתוב לי, ארז
              טל-שיר, במייל{" "}
              <a href="mailto:erez2812345@gmail.com" className="text-link">
                erez2812345@gmail.com
              </a>
              , עם תיאור הבעיה והעמוד שבו היא הופיעה. אחזור אליכם ואטפל בזה.
            </p>
          </section>
        </div>
  </>
);

const AccessibilityEn = () => (
  <>
    <h1 className="cor-title mt-6 text-foreground">Accessibility statement</h1>
    <p className="mt-2 text-sm text-muted-foreground">
      Last updated: December 2026. Translated from the{" "}
      <a href="/accessibility/" hrefLang="he" className="text-link">
        Hebrew page
      </a>
      , which is the original.
    </p>

    <div className="mt-10 space-y-8 text-base leading-relaxed text-foreground">
      <section className="space-y-2">
        <h2 className="cor-subheading text-foreground">Level of accessibility</h2>
        <p>
          The site was built to meet the Israeli standard IS 5568, which is based on the WCAG 2.0
          guidelines, at level AA. The site is in Hebrew and English: the Hebrew pages read right to left,
          and the English pages left to right.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="cor-subheading text-foreground">What was done</h2>
        <ul className="list-disc space-y-2 ps-6">
          <li>A &quot;Skip to content&quot; link at the top of the pages, for quick keyboard navigation.</li>
          <li>Every page declares its language, so a screen reader reads it in the right one.</li>
          <li>
            The operating system&apos;s &quot;reduce motion&quot; setting is respected: animations are
            reduced or stop.
          </li>
          <li>Hebrew captions for the video testimonial, which is in Hebrew, on the Hebrew home page.</li>
          <li>Alternative text for images, and a hierarchy of headings on every page.</li>
          <li>Automated accessibility checks (axe) that run on some of the pages with every code change.</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="cor-subheading text-foreground">Known limitations</h2>
        <p>
          A check made in September 2026 found a few items that do not yet fully meet the standard, and they
          are being worked on:
        </p>
        <ul className="list-disc space-y-2 ps-6">
          <li>Some of the small labels (10 to 11 pixels) in copper, whose contrast is borderline.</li>
          <li>The footnote buttons are smaller than 24 pixels, so they are hard to tap on a touch screen.</li>
          <li>On the protocol page, stages not yet reached by scrolling are shown in a faded shade.</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="cor-subheading text-foreground">Contact about accessibility</h2>
        <p>
          Did you run into a difficulty, or something that does not work as it should? You can write to me,
          Erez Tal-Shir, at{" "}
          <a href="mailto:erez2812345@gmail.com" className="text-link">
            erez2812345@gmail.com
          </a>
          , with a description of the problem and the page where it appeared. I will get back to you and
          deal with it.
        </p>
      </section>
    </div>
  </>
);

export default Accessibility;
