import { Link } from "react-router-dom";
import { trackCtaClick } from "@/lib/analytics";
import { NEWSLETTER_SUBSCRIBERS_HE, NEWSLETTER_URL } from "@/lib/contact";
import SectionHead from "./SectionHead";

const portrait = `${import.meta.env.BASE_URL}portrait.webp`;

/**
 * Who this is for, who it is not for, and who is on the other side of the
 * call, on one spread.
 *
 * The filter is part of the conversion, not a courtesy: a call with someone
 * the programme cannot help costs both people thirty minutes and trains the
 * page to attract the wrong reader. The "for" list is written as situations,
 * not segments (graph H21), and drawn from conditions the graph and the site
 * already state: the ICP node's entry trigger (left a job, unpaid leave,
 * unstable income), which is what makes the gap felt now (the payable-answer
 * filter's first condition); the form's screen for an active practice; and
 * the FAQ's weekly rhythm. The "not for" list is the previous
 * NotForEveryoneSection, in the plural it took on 2026-09-30.
 *
 * The origin paragraph is OriginStorySection's, cut to its first beat.
 */
const FOR = [
  // "Already with first clients": stage 0 on /protocol tells someone with no
  // clients that the programme is not for them yet, and this line used to
  // invite exactly that reader (outside audit, 28.11).
  "אתם בתחילת הדרך כעצמאים, כבר עם לקוחות ראשונים, ובוער לכם להבין מה בעצם אתם מוכרים.",
  "יש לכם כבר לקוחות מרוצים, אבל קשה לכם להסביר למי שעוד לא עבד איתכם למה לבחור דווקא בכם.",
  "אתם משלבים שני עולמות, ולא מצליחים להסביר את השילוב במשפט אחד.",
  "אתם מוכנים לפגישה בשבוע ולמשימה קצרה בין הפגישות, במשך חודש.",
];

// "You serve mainly corporations, not the self-employed" was cut on 30.11
// (Erez): it turned away a profile that bought, a business selling to
// companies, and the fit call already screens with its two questions.
const NOT_FOR = [
  "יש לכם כבר 30+ לקוחות פעילים ואתם רוצים לסנן.",
  "אתם רגילים לעבוד לפי תחושה, ועבודה לפי מבנה תעצבן אתכם.",
  "אתם מחפשים בעיקר מישהו שיחזיק לכם את היד, ואני פחות מתחבר לזה.",
];

const FitSection = () => (
  <section
    id="fit"
    dir="rtl"
    aria-labelledby="fit-title"
    className="ld-section border-t border-foreground/10"
  >
    <div className="mx-auto max-w-6xl px-5 sm:px-6">
      <SectionHead label="התאמה" />
      <h2 id="fit-title" className="cor-title mt-4 max-w-2xl text-foreground">
        למי זה מתאים
      </h2>

      {/* The "for" list sits on the page; only the "not for" list keeps its
          faded, dashed sheet (2.10). Twin cards read as a stock block, but two
          blind A/B rounds showed the contrast is what makes the filter work. */}
      <div className="mt-12 grid items-start gap-10 md:grid-cols-2 md:gap-14">
        <div>
          <h3 className="font-heading text-xl font-black text-foreground">
            מתאים לכם אם
          </h3>
          <ul className="mt-4">
            {FOR.map((line) => (
              <li key={line} className="border-t border-foreground/15 py-4 leading-relaxed text-foreground">
                {line}
              </li>
            ))}
          </ul>
        </div>

        <div className="ld-draft p-6 sm:p-8">
          <h3 className="font-heading text-xl font-black text-foreground">
            פחות מתאים לכם אם
          </h3>
          <ul className="mt-5 space-y-4">
            {NOT_FOR.map((line) => (
              <li key={line} className="flex gap-3 leading-relaxed text-muted-foreground">
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Who is on the other side of the call. */}
      <div className="mt-16 grid items-center gap-8 md:grid-cols-[auto_1fr] md:gap-12">
        <img
          src={portrait}
          alt="ארז טל-שיר"
          width={200}
          height={200}
          loading="lazy"
          decoding="async"
          className="h-36 w-36 rounded-full border border-border object-cover sm:h-44 sm:w-44"
        />
        <div className="max-w-2xl">
          <p className="cor-overline-he">מי מולכם בשיחה</p>
          <p className="mt-4 font-heading text-2xl font-black leading-snug text-foreground sm:text-3xl">
            אני עושה את זה כי הייתי בדיוק שם.
          </p>
          <p className="cor-body-lg mt-4 text-foreground">
            היה לי ידע וניסיון מתחומים מגוונים, ולא הבנתי איך אני גוזר את כולם למשהו אחד שמגיע לו כסף. ניסיתי המון זמן להבין את זה, ומשם יצא התהליך שאני עושה היום.
          </p>
          {/* A way to judge him before giving him half an hour: his own
              answers, and how many people chose to get them (28.12). */}
          <p className="cor-body-lg mt-4 text-foreground">
            לפני שמדברים איתי אפשר לראות איך אני חושב. פעם בשבוע אני עונה בניוזלטר שלי על שאלה אחת ששאלו אותי בשיחה, ויש לו {NEWSLETTER_SUBSCRIBERS_HE}.
          </p>
          <div className="mt-4 flex flex-wrap gap-x-8 gap-y-4">
            <a
              href={NEWSLETTER_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackCtaClick("newsletter_fit")}
              className="ld-link"
            >
              לקרוא את הניוזלטר
              <span className="sr-only"> (נפתח בלינקדאין)</span>
            </a>
            <Link to="/about/" className="ld-link">
              עוד עליי
            </Link>
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default FitSection;
