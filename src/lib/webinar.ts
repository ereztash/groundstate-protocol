/**
 * The next webinar, as one line in the footer (29.12.2026, Erez: «כן, תעלה
 * לאתר»). The words are the ones he approved. The line leaves by itself when
 * the webinar starts: on an earlier webinar the sign up stayed open after the
 * end, and people got a link to a room that was already closed.
 *
 * To announce the next one, add a row. A test holds the day, the date and the
 * hour in `text` to `start`.
 */
export type Webinar = {
  /** Israel time, with its offset. The line is gone from this moment. */
  start: string;
  text: string;
  /** `src=site` is what the sign up sheet writes as the source. */
  url: string;
};

export const WEBINAR_LINK_WORDS = "אפשר להירשם כאן";

export const WEBINARS: Webinar[] = [
  {
    start: "2027-01-05T20:00:00+02:00",
    text: "ביום שלישי, 5.1, בשעה 20:00, אני מעביר וובינר על איך להשיג את הלקוח הבא. נדבר על למי לפנות ומה לכתוב לו.",
    url: "https://maapes-events.vercel.app/first-message/?src=site",
  },
];

/** The nearest webinar that has not started, or none. */
export function nextWebinar(now: number = Date.now(), all: Webinar[] = WEBINARS): Webinar | undefined {
  return all
    .filter((w) => Date.parse(w.start) > now)
    .sort((a, b) => Date.parse(a.start) - Date.parse(b.start))[0];
}
