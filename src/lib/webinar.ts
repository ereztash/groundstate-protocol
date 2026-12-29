/**
 * The coming webinars (29.12.2026, Erez: «כן, תעלה לאתר», and the same day «כן,
 * תוסיף לאתר גם את 25.1»). The strip under the header (WebinarStrip) shows the
 * nearest one with a clock, and the footer (WebinarLine) a line for each. Both
 * drop a webinar by themselves when it starts: on an earlier webinar the sign
 * up stayed open after the end, and people got a link to a room that was
 * already closed.
 *
 * To announce the next one, add a row. A test holds `when` to `start`.
 */
export type Webinar = {
  /** Israel time, with its offset. The line is gone from this moment. */
  start: string;
  when: string;
  topic: string;
  /** The rest of the footer's line, after `when`. */
  about: string;
  /** The sign up page. `?src=` is what its sheet writes as the source. */
  url: string;
};

export const WEBINAR_LINK_WORDS = "אפשר להירשם כאן";

export const WEBINARS: Webinar[] = [
  {
    start: "2027-01-05T20:00:00+02:00",
    when: "יום שלישי, 5.1, בשעה 20:00",
    topic: "איך להשיג את הלקוח הבא",
    about: "אני מעביר וובינר על איך להשיג את הלקוח הבא. נדבר על למי לפנות ומה לכתוב לו.",
    url: "https://maapes-events.vercel.app/first-message/",
  },
  {
    start: "2027-01-25T20:00:00+02:00",
    when: "יום שני, 25.1, בשעה 20:00",
    topic: "למה שיבחרו דווקא בכם?",
    about: "אני מעביר וובינר על השאלה למה שיבחרו דווקא בכם, כשלכולם יש אותו צ'אט של בינה מלאכותית. נעבור על לקוח אחד שעזרתם לו, ותצאו עם משפט שאפשר להגיד ללקוח הבא.",
    url: "https://maapes-events.vercel.app/why-you/",
  },
];

/** The webinars that have not started, nearest first. */
export function comingWebinars(now: number = Date.now(), all: Webinar[] = WEBINARS): Webinar[] {
  return all
    .filter((w) => Date.parse(w.start) > now)
    .sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
}
