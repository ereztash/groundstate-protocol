/**
 * Single source of truth for client proof.
 *
 * These clients are already displayed publicly on the landing page (text +
 * video testimonials) and are approved for reuse across the whole site. Do NOT
 * add clients here who are not already public on the landing page — other names
 * that appear in internal material require separate, explicit consent.
 *
 * Three exceptions, and they name nobody: `sessionMoments`, `routeExamples`
 * and `firstCallWords`, further down.
 */

export type Testimonial = {
  quote: string;
  /**
   * One sentence from `quote`, verbatim, shown before the rest is expanded.
   *
   * F-pattern scanning means a twelve-line block is skipped whole, so the
   * strongest sentence in it never lands. Until 4.12 only the long ones had
   * one, and the home page showed two kinds of card side by side; since then
   * every testimonial there has one, so the cards read as one series (Erez,
   * 4.12: the same size, so the eye sees "another example of the same thing"). This is progressive disclosure, not editing —
   * the full text is always present and one click away, and the rule at the top
   * of this file still holds. Must appear in `quote` character for character;
   * clients.test.ts fails if it does not.
   */
  pullQuote?: string;
  attribution: string;
  /** Optional secondary credential / outcome line under the name. */
  outcome?: string;
  /** Optional LinkedIn URL; renders the name as a verification link. */
  linkedin?: string;
  /** Optional photo path; falls back to initials if absent. */
  photo?: string;
  initials?: string;
};

/** Full text testimonials (rendered on the landing ClientProofSection). */
export const testimonials: Testimonial[] = [
  {
    // Public LinkedIn recommendation to Erez, 15.11.2026, copied verbatim. Erez chose on 18.11.2026 to show it on the site.
    quote:
      "עברתי עם ארז תהליך של ליווי עסקי במטרה לדייק את השירות שאני נותנת ולהגיע ליותר לקוחות. הליווי היה עבורי משמעותי, מדויק ושונה ממה שהכרתי עד היום. אחד הדברים המרשימים ביותר בעבודה עם ארז הוא היכולת שלו להקשיב לעומק, לזהות את הדברים שנמצאים בין השורות ולשקף אותם בחזרה בצורה שעוזרת לעשות סדר בתובנות, במחשבות ובחוויות האישיות והמקצועיות. באמצעות שיחות על אירועים מהעבר, ארז עזר לי לזהות ולזקק את הערך הייחודי שאני מביאה איתי מבחינה מקצועית ללקוחות שלי- את מה שמבדל אותי מאחרים שמעניקים שירות דומה. הוא יודע לקחת עולם שלם של יכולות, רעיונות ותובנות, ולזקק אותו לשירות אחד ברור, ממוקד ומדויק, שאפשר להסביר ולתקשר החוצה בניסוח פשוט. הוא עוזר להתמקד במה שבאמת מייחד אותך, ולא להתפזר על פני אינספור שירותים ויכולות. דבר נוסף שהיה לי חשוב במיוחד הוא שארז לא ניסה לייצר עבורי מסר שיווקי שנשמע טוב על הנייר, אלא הקפיד שהמסר יהיה באמת שלי, במילים שלי, כזה שאני יכולה לעמוד מאחוריו ולהרגיש איתו שלמה. מעבר למקצועיות, התקשורת והעבודה איתו נעימות מאוד. הוא קשוב, גמיש ומתאים את התהליך לאדם שמולו והליווי מתנהל בשקיפות מלאה. אני ממליצה על הליווי של ארז בחום, במיוחד למי שמרגיש שיש לו הרבה מקצועיות להציע אבל לא מצליח להגיע למכירות.",
    pullQuote: "הקפיד שהמסר יהיה באמת שלי, במילים שלי",
    attribution: "חרות דרור",
    outcome: "יועצת CRM ו-AI (Microsoft Dynamics 365)",
    linkedin: "https://www.linkedin.com/in/cherut-dror-315a34197/",
  },
  {
    quote:
      "ארז פשוט מקצוען! כבר בפגישה הראשונה הוא הצליח להעלות תובנות שלא הייתי מגיעה אליהן בלעדיו. ארז רגיש, חכם, מתוחכם ובעל ידע רב ונרחב. מרגישים כמה הוא מסור ומחויב, ובאמת בא להוביל לשינוי והתפתחות של הלקוח. אני ממליצה.",
    pullQuote:
      "כבר בפגישה הראשונה הוא הצליח להעלות תובנות שלא הייתי מגיעה אליהן בלעדיו.",
    attribution: "נועם אורן",
    outcome: "מנהלת הצלחת לקוחות ב-Movement Group",
    linkedin: "https://www.linkedin.com/in/noam-oren-836668395/",
    photo: `${import.meta.env.BASE_URL}clients/noam-oren.webp`,
  },
  {
    quote:
      "הגעתי לארז אחרי תקופה ארוכה של חיפושים מתישים במיוחד, והוא פשוט שינה לי את הפרספקטיבה. במקום להמשיך ״לירות לכל הכיוונים״ עם מאות קורות חיים, הוא עזר לי להתמקד במה שאני באמת חזק בו ולהפוך את זה לכלי עבודה בשטח. ארז יורד לפרטים הכי קטנים, והמתודולוגיה שלו מבוססת על הניסיון המעשי והאקדמי המרשים מאוד שלו. הוא ידע לזהות בדיוק איפה החוזקות שלי ואיפה אני צריך להשתפר, ונתן לי ביטחון בדרך שבה אני מציג את עצמי. הוא עזר לי ״לטרגט״ את משרות היעד שלי, ובפרט את בעלי התפקידים שאיתם אני צריך ליצור חיבור כדי להגיע אליהן. אבל מה שבאמת הכי חימם לי את הלב, מעבר למקצועיות: הוא קודם כל בן אדם שמדבר בגובה העיניים, איש נחמד שמנסה לעזור בכל דרך אפשרית, הוא מחזק מילואימניקים ומקדם אותנו בדרך המאוד מסובכת שלנו בחזרה הביתה, והוא לעולם לא מסתכל על השעון כשהוא מדבר איתך. ממליץ בחום לכל מי שרוצה תוצאות ולא רק הבטחות — ובעיקר למי שרוצה לדבר עם בן אדם ולא עם ארנק שממתין לכסף שלך.",
    pullQuote: "הוא עזר לי להתמקד במה שאני באמת חזק בו",
    attribution: "סמואל די פורטו",
    linkedin: "https://www.linkedin.com/in/samuel-di-porto-83151a369/",
    photo: `${import.meta.env.BASE_URL}clients/samuel-di-porto.webp`,
  },
  {
    // What May wrote to Erez after their work (May to June 2026), as quoted
    // in his post of 26.6 with her permission. She approved it for the site on
    // 3.10.2026: full name and LinkedIn link, no photo.
    quote:
      "פעלתי בשני מישורים במקביל והיה לי קשה לחבר ביניהם ולהסביר בצורה ברורה מה אני באמת מציעה. עזרת לי למצוא את החוט המקשר בין כל מה שאני עושה, לחדד את האסטרטגיה להמשך, ובעיקר להבין איך לתאר את הערך שאני מביאה במדויק. דחפת אותי להעז לתמחר את עצמי לפי מה שאני באמת מאמינה שאני שווה. ויותר מהכול, עזרת לי לחזק את האמון שלי בעצמי.",
    pullQuote: "דחפת אותי להעז לתמחר את עצמי לפי מה שאני באמת מאמינה שאני שווה.",
    attribution: "מאי מור",
    linkedin: "https://www.linkedin.com/in/may-mor-06721820/",
  },
  {
    // Public LinkedIn recommendation to Erez, 21.7.2026, copied verbatim. Erez chose on 18.11.2026 to show it on the site.
    quote:
      "עבדנו עם ארז בתהליך חידוד הבידול והשיווק שלנו, ומהרגע הראשון היה ברור שהוא לא עובד לפי תבנית קבועה. הוא ידע להבין מי יושב מולו, לקרוא את הדינמיקה בינינו, ולהתאים את הדרך שבה הוא עובד ומתקשר כך שתהיה נכונה לנו. לא פעם הוא שינה את התכנון המקורי שלו תוך כדי התהליך, רק כדי שהעבודה תהיה מדויקת יותר עבורנו ולא להפך. מה שהרשים אותנו במיוחד הוא היכולת שלו לזהות את הסיפורים והחוזקות שכבר היו קיימים אצלנו, ולעזור לנו להוציא אותם החוצה בצורה ברורה ומעשית, בלי לנסות להלביש עלינו מסרים שלא מתאימים לנו. מעבר למקצועיות, הרגשנו שיש מולנו אדם שמקשיב באמת, גמיש כשצריך, ומחויב לכך שהתהליך יתאים ללקוח ולא שהלקוח יתאים לתהליך. ממליצים עליו בחום לכל מי שמחפש לחדד את המסר העסקי שלו בצורה אותנטית ומדויקת.",
    pullQuote:
      "מה שהרשים אותנו במיוחד הוא היכולת שלו לזהות את הסיפורים והחוזקות שכבר היו קיימים אצלנו",
    attribution: "שחר פיק",
    outcome: "סמנכ״ל תפעול ושותף מייסד ב-Pick.AI",
    linkedin: "https://www.linkedin.com/in/shachar-pick/",
  },
  {
    // Public LinkedIn recommendation to Erez, 11.8.2026, copied verbatim. Erez chose on 18.11.2026 to show it on the site.
    quote:
      "הייתה לי שיחה מצוינת עם ארז סביב סוגיות עסקיות שונות. זו הייתה שיחה עניינית, רחבה ומדויקת, שבה הוא ידע לשאול את השאלות הנכונות, להקשיב באמת ולהגיב בצורה חדה ונעימה. בלטה לי היכולת שלו להסתכל על נושאים מכמה זוויות, לחבר בין תחומי ידע שונים ולזקק את מה שחשוב בתוך המורכבות. ארז מביא חשיבה עסקית מסודרת, סקרנות אמיתית ודרך תקשורת מאוד נעימה. ממליצה בחום לכל מי שמחפש ייעוץ עסקי שמבוסס על הקשבה, דיוק וראייה רחבה.",
    pullQuote:
      "הוא ידע לשאול את השאלות הנכונות, להקשיב באמת ולהגיב בצורה חדה ונעימה",
    attribution: "אינה קוגן",
    outcome: "בעלת הסטודיו Studio Bika",
    linkedin: "https://www.linkedin.com/in/inna-kogan-bika/",
  },
];

/**
 * The video testimonial's transcript line, moved here from VideoTestimonial so
 * every verbatim client word lives in one file. Nothing in this file is edited
 * for house style: these are other people's sentences, and altering them to fit
 * a rule about punctuation would misquote them. See the exemption in
 * src/lib/noDashes.test.ts.
 */
export const videoTestimonial = {
  /**
   * What Guy says in the video, word for word from its captions
   * (public/media/testimonial-guy.he.vtt), from "ארז הוא בן אדם" on. Until
   * 2026-10-01 this was a smoothed paraphrase ("ארז לא רק נותן פתרון — הוא
   * מנחה אותך…") that the site audit's readers took for chatbot copy. Spoken
   * words carry no dash, so the caption's dash is a comma here.
   */
  quote:
    "ארז הוא בן אדם שלא רק יגיד לכם מה הפתרון, הוא ינחה אתכם לחשוב עמוק יותר מי אתם ומה עברתם בחיים האלה, והוא גם יזהה את זה מאוד מהר. הוא יגרום לכם לתת הצעת ערך שגם תדבר אליכם וגם תדבר לקהל שאתם רוצים לפנות אליו. לי זה עזר המון למקד את הצעת הערך שלי, ואני מרגיש את זה באחוזי ההמרה כמעט כל יום.",
  /** Verbatim substring of `quote`, used beside the price in the hero. */
  pullQuote:
    "לי זה עזר המון למקד את הצעת הערך שלי, ואני מרגיש את זה באחוזי ההמרה כמעט כל יום.",
  /**
   * Verbatim substring of `quote`, shown beside the video among the
   * recommendations (30.12). Another sentence than the hero's, so the page
   * does not say the same one twice.
   */
  proofQuote:
    "הוא ינחה אתכם לחשוב עמוק יותר מי אתם ומה עברתם בחיים האלה, והוא גם יזהה את זה מאוד מהר.",
  attribution: "גיא כהן",
  linkedin: "https://www.linkedin.com/in/guycohen-ai/",
} as const;

export type ClientExcerpt = {
  /** An unbroken run of the person's public recommendation, verbatim. */
  text: string;
  attribution: string;
  credential?: string;
  linkedin: string;
};

/**
 * Sentences for /bidul, the five-questions worksheet: what it was like to be
 * asked, in the words of people who were. Each is an unbroken run out of a
 * recommendation already shown on the landing page, so the rule at the top of
 * this file holds and no new person is named. clients.test.ts fails if one of
 * them drifts from its source by a single character.
 */
export const worksheetVoices = {
  ownWords: {
    text: "ארז לא ניסה לייצר עבורי מסר שיווקי שנשמע טוב על הנייר, אלא הקפיד שהמסר יהיה באמת שלי, במילים שלי, כזה שאני יכולה לעמוד מאחוריו ולהרגיש איתו שלמה.",
    attribution: "חרות דרור",
    credential: "יועצת CRM ו-AI (Microsoft Dynamics 365)",
    linkedin: "https://www.linkedin.com/in/cherut-dror-315a34197/",
  },
  alreadyThere: {
    text: "מה שהרשים אותנו במיוחד הוא היכולת שלו לזהות את הסיפורים והחוזקות שכבר היו קיימים אצלנו, ולעזור לנו להוציא אותם החוצה בצורה ברורה ומעשית, בלי לנסות להלביש עלינו מסרים שלא מתאימים לנו.",
    attribution: "שחר פיק",
    credential: "סמנכ״ל תפעול ושותף מייסד ב-Pick.AI",
    linkedin: "https://www.linkedin.com/in/shachar-pick/",
  },
  betweenLines: {
    text: "אחד הדברים המרשימים ביותר בעבודה עם ארז הוא היכולת שלו להקשיב לעומק, לזהות את הדברים שנמצאים בין השורות ולשקף אותם בחזרה בצורה שעוזרת לעשות סדר בתובנות, במחשבות ובחוויות האישיות והמקצועיות.",
    attribution: "חרות דרור",
    credential: "יועצת CRM ו-AI (Microsoft Dynamics 365)",
    linkedin: "https://www.linkedin.com/in/cherut-dror-315a34197/",
  },
} satisfies Record<string, ClientExcerpt>;

export type SessionTurn = {
  /** Erez's own line, or a client's. A client's line never carries a name. */
  who: "erez" | "client";
  /** An unbroken run of one speaker, as the session transcript has it. */
  text: string;
  /** Lines of the transcript were passed over between the turn before and this one. */
  later?: boolean;
};

/**
 * Moments from inside the sessions, for /bidul. They are shown with no name:
 * no attribution, credential, link or date, and nothing beside them that
 * points to who was speaking. Putting a name on one needs that person's
 * consent first, and then it belongs with the testimonials above.
 *
 * Each `text` is an unbroken run of one speaker out of the session transcript,
 * word for word. The transcripts are not in this repository, so clients.test.ts
 * can only check what was not added: a name, a link, a date.
 */
export const sessionMoments: SessionTurn[][] = [
  [
    {
      who: "erez",
      text: "תפסיק להגיד שככה נכון לעשות, כי אני חושב ששם מסתתר, אה, בידול שאנחנו צריכים רגע לאתר אותו.",
    },
    {
      who: "client",
      later: true,
      text: "כאילו אני סוג של עושה את זה obvious, אבל זה לא obvious לכולם.",
    },
  ],
  [
    { who: "client", text: "זה מדייק את ההיסטוריה שלי לערך הייחודי שלי." },
    { who: "erez", text: "המשפט הזה בעיניי הוא שווה, שווה הכול." },
  ],
];

/**
 * The real answers beside the two ways to start /bidul (2026-11-26): one
 * question, or all five. Shown with no name, the same way as `sessionMoments`,
 * and under the same rule: each `text` is an unbroken run of one speaker, word
 * for word out of a first differentiation session, and putting a name on it
 * needs that person's consent first.
 *
 * `one` is the answer to the comparison question asked about a single client,
 * the one question the short way asks. `five` is what the same person said a
 * little earlier, about what was done for that client: the ground the long
 * way covers before it gets there. One line, ending one word early: the
 * recording trails off on "שהם", and a dangling word reads as a typo. A
 * line that became someone's positioning line is not used here, since it
 * points to them even without a name.
 */
export const routeExamples: { one: SessionTurn[]; five: SessionTurn[] } = {
  one: [
    {
      who: "client",
      text: "איש מקצוע אחר שהיה בא במקומי, יכול להיות שהוא היה פותר להם את הבעיה, אבל הם לא היו מבינים איך הוא פתר להם את הבעיה.",
    },
  ],
  five: [{ who: "client", text: "בעצם אני הבנתי לעומק גם את התהליכים שהם עושים וגם את האנשים." }],
};

/**
 * What one person said in the last minutes of a first call with Erez, shown in
 * the booking section with no name, the same way as `sessionMoments`. In the
 * call itself she agreed to the use of its last part, without her face. Her
 * name goes beside it only if she says yes to that too, and then it belongs
 * with the testimonials above.
 *
 * Each item is an unbroken run out of one line of the call transcript, word
 * for word, with only its closing punctuation dropped. The page joins them
 * with an ellipsis, and the ellipsis is the only mark of what was left out.
 * The transcript is not in this repository, so clients.test.ts checks what
 * must not be added: a name, a link, a date, or a cut hidden inside an item.
 */
export const firstCallWords: readonly string[] = [
  "נתת לי פה איזשהו מראה לגבי עצמי",
  "אתה באמת בא מעולמות מנוגדים וזה מביא המון ערך בעולם שלנו",
  "אתה יועץ רגשי בעולמות אסטרטגיים",
  "מפגש כזה קצת מוציא אותי מהפוקוס שלי",
  "הוא מוציא אותי ומחזיר אותי בחזרה",
  "ממקום אחר",
];

export type ClientCredit = {
  name: string;
  /** Short credential line, when one is public. */
  credential?: string;
  linkedin: string;
};

/**
 * Compact attributions for proof strips on any page. Order = video first
 * (גיא כהן), then the text testimonials — matching the landing.
 */
export const approvedClients: ClientCredit[] = [
  {
    name: "גיא כהן",
    credential: "יועץ AI לעצמאים · מוביל קהילה של 1,500+",
    linkedin: "https://www.linkedin.com/in/guycohen-ai/",
  },
  {
    name: "נועם אורן",
    credential: "מנהלת הצלחת לקוחות ב-Movement Group",
    linkedin: "https://www.linkedin.com/in/noam-oren-836668395/",
  },
  {
    name: "סמואל די פורטו",
    linkedin: "https://www.linkedin.com/in/samuel-di-porto-83151a369/",
  },
  {
    name: "מאי מור",
    linkedin: "https://www.linkedin.com/in/may-mor-06721820/",
  },  {
    name: "חרות דרור",
    credential: "יועצת CRM ו-AI (Microsoft Dynamics 365)",
    linkedin: "https://www.linkedin.com/in/cherut-dror-315a34197/",
  },
  {
    name: "שחר פיק",
    credential: "סמנכ״ל תפעול ושותף מייסד ב-Pick.AI",
    linkedin: "https://www.linkedin.com/in/shachar-pick/",
  },
  {
    name: "אינה קוגן",
    credential: "בעלת הסטודיו Studio Bika",
    linkedin: "https://www.linkedin.com/in/inna-kogan-bika/",
  },
];
