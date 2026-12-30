import { Link } from "react-router-dom";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { otherOf, pairOf, usePageLanguage } from "@/hooks/useHomeLanguage";
import { ArrowLeft, ArrowRight } from "lucide-react";

/**
 * Rewritten 2026-09-29 against what the form actually sends
 * (DiagnosticFormSection.tsx onSubmit, apps-script/Code.gs).
 *
 * The May version listed five fields while the payload carried nine: the
 * screening answer, the wizard's answers and free text, and the CTA that led to
 * the form were missing. It also said wizard progress "נשאר במכשירך", which was
 * true until the lead was submitted and false after, since the form reads it
 * back and sends it with the lead. Added the three things the duty to inform
 * asks for and the page did not say: that providing the data is voluntary,
 * what it is used for, and that the processors store it outside Israel.
 *
 * Retention is stated without a number on purpose. No retention period was
 * found in the operator's documents, and a page that commits to one nobody
 * decided on is the defect this repo keeps removing. The PR asks for one.
 *
 * The content wrapper became <main>: axe flagged the page for having no main
 * landmark.
 */
/**
 * /en/privacy (3.12, the whole site in English): the same policy, translated,
 * with the Hebrew page named as the original. It opens with what the English
 * pages collect, which is less than the Hebrew home page: they have no form,
 * and the reader writes on WhatsApp or books in Calendly. The rest of the
 * site's practice follows, because a reader moves between the two languages
 * on one consent choice and one browser.
 */
const META = {
  he: {
    title: "מדיניות פרטיות | COR-SYS",
    description:
      "איך נאסף ומשמש מידע באתר COR-SYS: הפרטים שנמסרים בטופס, נתוני שימוש (רק לאחר אישור), והזכויות שלכם.",
    path: "/privacy",
  },
  en: {
    title: "Privacy policy | COR-SYS",
    description:
      "How information is collected and used on the COR-SYS site: what you send, usage data (only after you accept), and your rights.",
    path: "/en/privacy",
  },
} as const;

const Privacy = ({ lang = "he" }: { lang?: "he" | "en" }) => {
  const en = lang === "en";
  useDocumentMeta(META[lang]);
  const pair = pairOf("privacy");
  usePageLanguage(lang, pair);

  return (
    <div dir={en ? "ltr" : "rtl"} className="min-h-screen bg-background text-foreground">
      <SiteHeader lang={lang} otherTo={otherOf(pair, lang)} />
      <main
        id="privacy-main"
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

        {en ? <PrivacyEn /> : <PrivacyHe />}
      </main>
      <SiteFooter lang={lang} otherTo={otherOf(pair, lang)} />
    </div>
  );
};

const PrivacyHe = () => (
  <>
        <h1 className="cor-title mt-6 text-foreground">מדיניות פרטיות</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          עודכן לאחרונה: דצמבר 2026
        </p>

        <div className="mt-10 space-y-9 text-base leading-relaxed text-foreground">
          <section className="space-y-2">
            <h2 className="cor-subheading text-foreground">מי אני</h2>
            <p>
              האתר מופעל על ידי ארז טל-שיר, עובד סוציאלי טכנולוגי ויועץ עסקי
              לעצמאים. לכל שאלה בנושא פרטיות אפשר לפנות במייל:{" "}
              <a href="mailto:erez2812345@gmail.com" className="text-link">
                erez2812345@gmail.com
              </a>
              .
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="cor-subheading text-foreground">איזה מידע נאסף</h2>
            <p>
              <span className="font-semibold text-foreground">
                פרטים שנמסרים בטופס:
              </span>{" "}
              שם, מספר טלפון, כתובת מייל (לא חובה), תיאור התקיעה במילים שלכם,
              התשובה לשאלה אם יש לכם עיסוק פעיל, וחלונות הזמן המועדפים לשיחה (לא
              חובה).
            </p>
            <p>
              <span className="font-semibold text-foreground">
                הרשמה לשאלה השבועית:
              </span>{" "}
              מי שנרשמים בתחתית הדף מוסרים כתובת מייל. נשמרים הכתובת, מועד
              ההרשמה והדף שבו נרשמתם.
            </p>
            <p>
              <span className="font-semibold text-foreground">
                תשובות השאלון:
              </span>{" "}
              מי שממלאים את השאלון שממליץ מאיפה להתחיל, התשובות שלהם והטקסט
              החופשי שכתבו בו נשמרים בדפדפן. אם אחר כך שולחים את הטופס, הם נשלחים
              יחד איתו.
            </p>
            <p>
              <span className="font-semibold text-foreground">מקור ההגעה:</span>{" "}
              איזה כפתור באתר הוביל לטופס, כדי לדעת אילו חלקים בעמוד עובדים.
            </p>
            <p>
              <span className="font-semibold text-foreground">
                נתוני שימוש (רק לאחר אישור):
              </span>{" "}
              אם אישרתם בבאנר ההסכמה, נטענים כלי ניתוח שאוספים נתונים אנונימיים
              על אופן השימוש באתר: Google Analytics 4 (עם הסתרת חלק מכתובת
              ה-IP) ו-Microsoft Clarity (מפות חום והקלטות סשן אנונימיות). בלי
              אישור, הם לא נטענים כלל.
            </p>
            <p>
              <span className="font-semibold text-foreground">
                ספירת ביקורים (לכל מבקר, בלי עוגיות):
              </span>{" "}
              האתר סופר כל דף שנפתח, ומאיפה הגיעו אליו: האתר המפנה, הקמפיין,
              המדינה, סוג המכשיר והדפדפן. הוא סופר גם כמה זמן הדף היה פתוח, עד
              איפה גללו בו, והאם לחצו על וואטסאפ, על היומן או על שליחת הטופס,
              והאם מילאו או העתיקו את אחד הכלים שבדפים,
              בלי שום דבר ממה שנכתב בהם. הספירה נעשית דרך GoatCounter, לא שומרת
              עוגייה ולא שומרת לאורך זמן מידע שמזהה אתכם, ולכן היא לא מחכה
              לאישור.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="cor-subheading text-foreground">
              למה, ואם חובה למסור
            </h2>
            <p>
              פרטי הטופס משמשים כדי לחזור אליכם, לתאם שיחת התאמה ולהתכונן אליה.
              הם לא משמשים לניוזלטר. כתובת שנמסרה בהרשמה לשאלה השבועית משמשת
              רק לשליחת השאלה ואישור ההרשמה, ואפשר להפסיק בכל רגע: עונים לאחד
              המיילים ״הסר״. שום פרט לא נמכר, ולא נמסר לאף גורם לצרכים שיווקיים.
            </p>
            <p>
              אין חובה חוקית למסור את המידע, ומסירתו תלויה ברצונכם. בלי שם וטלפון
              אי אפשר לחזור אליכם.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="cor-subheading text-foreground">
              איפה המידע נשמר ומי מעבד אותו
            </h2>
            <p>
              פרטי הטופס נשלחים דרך Google Apps Script, נשמרים בגיליון Google
              Sheets פרטי שבשליטתי, ומגיעים אליי גם כהתראה במייל. אם השארתם
              כתובת מייל, תקבלו אליה אישור קבלה אחד, אוטומטי, עם המועד שבו אחזור
              אליכם וקישור לקביעת שיחה. תיאום הפגישה נעשה ב-Calendly. ההרשמה
              לשאלה השבועית עוברת באותה דרך, נשמרת בנפרד מהפניות וגם במחשב שלי,
              והמיילים יוצאים מתיבת ה-Gmail שלי.
            </p>
            <ul className="list-none space-y-1.5">
              <li>
                Google (Apps Script, Sheets, Gmail, Analytics): שמירת הטופס,
                התראה, וניתוח שימוש לאחר אישור.
              </li>
              <li>Microsoft Clarity: ניתוח חוויית משתמש, רק לאחר אישור.</li>
              <li>GoatCounter: ספירת ביקורים ולחיצות, בלי עוגיות.</li>
              <li>Calendly: תיאום הפגישות.</li>
              <li>WhatsApp: הודעות שכותבים לי שם.</li>
            </ul>
            <p>
              השירותים האלה שומרים מידע גם בשרתים מחוץ לישראל. לכל אחד מהם
              מדיניות פרטיות משלו, החלה בעת השימוש בשירות.
            </p>
            <p>
              המידע נשמר כל עוד הוא נחוץ למטרה שלשמה נמסר, ואפשר לבקש את מחיקתו
              בכל עת.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="cor-subheading text-foreground">
              עוגיות ואחסון מקומי
            </h2>
            <p>
              Google Analytics ו-Clarity משתמשים בעוגיות, ונטענים רק לאחר אישור.
              ספירת הביקורים לא משתמשת בעוגיות. בנוסף, האתר שומר
              בדפדפן (localStorage) את בחירת ההסכמה, מזהה אקראי שאינו מקושר לשם
              או לפרטים, ואת ההתקדמות בשאלון. הבחירה והמזהה נשארים במכשיר.
              ההתקדמות בשאלון נשארת במכשיר עד ששולחים את הטופס, ואז היא נשלחת
              איתו, כמתואר למעלה. גם מה שכותבים בחמש השאלות, בדף הבית או
              בדף שלהן, נשמר בדפדפן,
              ויוצא ממנו רק אם בוחרים לשלוח אותו. מה שכותבים בתבנית של הצעת
              המחיר נשמר בדפדפן, ולא נשלח.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="cor-subheading text-foreground">הזכויות שלכם</h2>
            <p>
              אפשר לבקש לעיין במידע שנשמר עליכם, לתקן אותו או למחוק אותו. אפשר
              גם לשנות את הסכמת הניתוח בכל עת (ניקוי נתוני הדפדפן יציג שוב את
              באנר ההסכמה). לכל בקשה אפשר לפנות למייל למעלה, ואחזור אליכם.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="cor-subheading text-foreground">שינויים במדיניות</h2>
            <p>
              ייתכנו עדכונים למדיניות הזו מעת לעת. הגרסה העדכנית תפורסם תמיד
              בעמוד זה, עם תאריך העדכון בראשו.
            </p>
          </section>
        </div>
  </>
);

const PrivacyEn = () => (
  <>
    <h1 className="cor-title mt-6 text-foreground">Privacy policy</h1>
    <p className="mt-2 text-sm text-muted-foreground">
      Last updated: December 2026. Translated from the{" "}
      <a href="/privacy/" hrefLang="he" className="text-link">
        Hebrew page
      </a>
      , which is the original.
    </p>

    <div className="mt-10 space-y-8 text-base leading-relaxed text-foreground">
      <section className="space-y-2">
        <h2 className="cor-subheading text-foreground">Who I am</h2>
        <p>
          The site is run by Erez Tal-Shir, a social worker and technologist and a business consultant for
          freelancers. For any question about privacy, write to{" "}
          <a href="mailto:erez2812345@gmail.com" className="text-link">
            erez2812345@gmail.com
          </a>
          .
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="cor-subheading text-foreground">What is collected</h2>
        <p>
          <span className="font-semibold text-foreground">On the English pages:</span> there is no form.
          You reach me by writing on WhatsApp or by booking a call in Calendly, and what you write or fill in
          there reaches me through those services.
        </p>
        <p>
          <span className="font-semibold text-foreground">The form on the Hebrew pages:</span> name, phone
          number, email (optional), what you are stuck on in your own words, the answer to whether you have
          an active practice, and the time windows you prefer for a call (optional).
        </p>
        <p>
          <span className="font-semibold text-foreground">The questionnaire on the Hebrew home page:</span>{" "}
          the answers, and anything you type, in the questionnaire that suggests where to start are kept in the browser.
          If you then send the form, they are sent with it.
        </p>
        <p>
          <span className="font-semibold text-foreground">Where you came from:</span> which button on the
          site led to the form, to know which parts of the page work.
        </p>
        <p>
          <span className="font-semibold text-foreground">Usage data (only after you accept):</span> if you
          accepted in the consent banner, analytics tools load and collect anonymous data on how the site is
          used: Google Analytics 4 (with part of the IP address masked) and Microsoft Clarity (heatmaps and
          anonymous session recordings). Without your consent they do not load at all.
        </p>
        <p>
          <span className="font-semibold text-foreground">Visit counting (every visitor, no cookies):</span>{" "}
          the site counts every page that is opened, and where the visit came from: the referring site, the
          campaign, the country, the type of device and the browser. It also counts how long the page was open,
          how far down it was scrolled, whether WhatsApp, the calendar or the form button was clicked, and
          whether one of the tools on the pages was filled in or copied, with nothing of what was written in them. The counting is done through GoatCounter, keeps no cookie
          and keeps no information that identifies you over time, so it does not wait for consent.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="cor-subheading text-foreground">Why, and whether you have to provide it</h2>
        <p>
          The information is used to get back to you, to set up a fit call and to prepare for it. It is not
          used for a newsletter, it is not sold, and it is not passed to anyone for marketing.
        </p>
        <p>
          There is no legal duty to provide it, and providing it is up to you. Without a way to reach you, I
          cannot get back to you.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="cor-subheading text-foreground">Where it is kept and who processes it</h2>
        <p>
          The Hebrew form is sent through Google Apps Script, kept in a private Google Sheets sheet that I
          control, and reaches me as an email alert. If you left an email address, you get one automatic
          confirmation there, with when I will get back to you and a link to book a call. Calls are booked
          in Calendly.
        </p>
        <ul className="list-none space-y-2">
          <li>
            Google (Apps Script, Sheets, Gmail, Analytics): keeping the form, the alert, and usage analytics
            after consent.
          </li>
          <li>Microsoft Clarity: user experience analytics, only after consent.</li>
          <li>GoatCounter: counting visits and clicks, with no cookies.</li>
          <li>Calendly: booking calls.</li>
          <li>WhatsApp: messages you write to me there.</li>
        </ul>
        <p>
          These services also keep information on servers outside Israel. Each has its own privacy policy,
          which applies when you use it.
        </p>
        <p>
          The information is kept for as long as it is needed for the purpose it was given for, and you can
          ask for it to be deleted at any time.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="cor-subheading text-foreground">Cookies and local storage</h2>
        <p>
          Google Analytics and Clarity use cookies, and load only after consent. The visit counting uses no
          cookies. The site also keeps in the browser (localStorage) your consent choice, a random identifier
          that is not linked to a name or any details, and your progress in the questionnaire. The choice and
          the identifier stay on the device. Progress in the questionnaire stays on the device until you send
          the form, and then it is sent with it, as described above. What you write in the five questions is
          kept in the browser too, and leaves it only if you choose to send it. What you write in the price
          quote template is kept in the browser, and is not sent.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="cor-subheading text-foreground">Your rights</h2>
        <p>
          You can ask to see the information kept about you, to correct it or to delete it. You can also
          change your analytics consent at any time (clearing the browser&apos;s data shows the consent banner
          again). For any request, write to the email above, and I will get back to you.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="cor-subheading text-foreground">Changes to this policy</h2>
        <p>
          This policy may be updated from time to time. The current version is always published on this page,
          with the date of the update at the top.
        </p>
      </section>
    </div>
  </>
);

export default Privacy;
