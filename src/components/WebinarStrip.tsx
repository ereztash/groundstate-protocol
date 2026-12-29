import { useEffect, useState } from "react";
import { comingWebinars } from "@/lib/webinar";

declare const __BUILT_AT__: number; // vite.config.ts

const MINUTE = 60_000;

/** What is left, in whole minutes, the last one counted until it ends. No days on the last day. */
function clock(left: number): [number, string][] {
  const m = Math.ceil(left / MINUTE);
  const [days, hours, minutes] = [Math.floor(m / 1440), Math.floor(m / 60) % 24, m % 60];
  const units: [number, string][] = [
    [days, days === 1 ? "יום" : "ימים"],
    [hours, hours === 1 ? "שעה" : "שעות"],
    [minutes, minutes === 1 ? "דקה" : "דקות"],
  ];
  return days ? units : units.slice(1);
}

/**
 * The nearest webinar, at the top of every Hebrew page: its topic, a clock to
 * its real start, and its sign up page. It scrolls away with the page and
 * passes to the next webinar when this one starts.
 *
 * It began as a line in the footer, which most visits never reach.
 * Erez, 29.12: «בוא נשים את זה במיקום בולט יותר, עם שעון עצר לאחור». The link
 * carries its own source, so the two places can be compared.
 *
 * Minutes and no seconds: a digit that moves every second beside the headline
 * pulls the eye off what the page offers. The prerendered page and the first
 * render go by the build time and leave the clock empty, so they match; the
 * clock's row keeps its height, so nothing moves when it fills.
 */
const WebinarStrip = () => {
  const [now, setNow] = useState<number>();
  const webinar = comingWebinars(now ?? __BUILT_AT__)[0];
  const left = webinar && now ? Date.parse(webinar.start) - now : 0;

  useEffect(() => {
    if ((window as unknown as { __PRERENDER__?: boolean }).__PRERENDER__) return;
    if (now && !webinar) return;
    const timer = setTimeout(() => setNow(Date.now()), now ? left % MINUTE || MINUTE : 0);
    return () => clearTimeout(timer);
  }, [now, webinar, left]);

  if (!webinar) return null;
  return (
    <aside
      dir="rtl"
      aria-label="הוובינר הקרוב"
      className="cor-webinar relative z-10 border-b border-foreground/10 bg-card text-foreground print:hidden"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-4 sm:px-6 md:flex-row md:items-center md:justify-between md:gap-8">
        <div>
          <p className="text-sm text-muted-foreground">וובינר ב{webinar.when}</p>
          <p className="font-heading text-xl font-black">{webinar.topic}</p>
        </div>
        <div className="flex h-10 items-center justify-between gap-6">
          {now && (
            <p role="timer" className="flex items-baseline gap-2 text-sm text-muted-foreground">
              <span className="hidden sm:inline">מתחיל בעוד</span>
              {clock(left).map(([n, unit]) => (
                <span key={unit}>
                  <b className="font-heading text-2xl font-black tabular-nums text-foreground">{n}</b> {unit}
                </span>
              ))}
            </p>
          )}
          <a
            href={`${webinar.url}?src=site-top`}
            target="_blank"
            rel="noopener noreferrer"
            className="cta-line ms-auto inline-flex h-10 shrink-0 items-center rounded-sm px-4 text-sm"
          >
            להרשמה לוובינר
            <span className="sr-only"> (נפתח בחלון חדש)</span>
          </a>
        </div>
      </div>
    </aside>
  );
};

export default WebinarStrip;
