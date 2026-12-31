/**
 * A calendar day written with the time zone it was meant in (31.12).
 *
 * An article's date is a day, "2026-12-01", and so was the video's upload
 * date. Google's structured-data rules ask for ISO 8601 with a time zone:
 * without one it reads the day in its own zone and reports the missing zone
 * as a warning (Search Console, URL inspection of the home page, 30.12).
 *
 * The day starts at midnight in Israel, at the offset Israel had on that day:
 * +02:00 in winter, +03:00 in summer. Anything that is not a plain day comes
 * back unchanged.
 */
export function israelDay(day: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return day;
  return `${day}T00:00:00${offsetOn(day)}`;
}

function offsetOn(day: string): string {
  try {
    // Noon UTC is the same calendar day in Israel, summer or winter.
    const name = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Jerusalem", timeZoneName: "longOffset" })
      .formatToParts(new Date(`${day}T12:00:00Z`))
      .find((p) => p.type === "timeZoneName")?.value;
    const offset = /([+-]\d{2}:\d{2})$/.exec(name ?? "")?.[1];
    if (offset) return offset;
  } catch {
    // An old browser without "longOffset". The published pages are built in a
    // current one, so this path only ever runs on a reader's screen.
  }
  return "+02:00";
}
