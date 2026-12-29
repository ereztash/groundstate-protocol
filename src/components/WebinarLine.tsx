import { useEffect, useState } from "react";
import { comingWebinars, WEBINAR_LINK_WORDS } from "@/lib/webinar";

const LONGEST_TIMER = 2 ** 31 - 1; // setTimeout fires at once past this

/**
 * Above the weekly question: one line for each coming webinar, with its sign up
 * page. Nothing when there is none. A page left open drops a line at its start.
 */
const WebinarLine = () => {
  const [webinars, setWebinars] = useState(() => comingWebinars());

  useEffect(() => {
    if (!webinars.length) return;
    const left = Date.parse(webinars[0].start) - Date.now();
    if (left > LONGEST_TIMER) return;
    const timer = setTimeout(() => setWebinars(comingWebinars()), Math.max(left, 0));
    return () => clearTimeout(timer);
  }, [webinars]);

  if (!webinars.length) return null;
  return (
    <div className="mb-10 max-w-2xl space-y-4 text-lg leading-relaxed">
      {webinars.map((webinar) => (
        <p key={webinar.url}>
          ב{webinar.when}, {webinar.about}{" "}
          <a
            href={`${webinar.url}?src=site`}
            target="_blank"
            rel="noopener noreferrer"
            className="whitespace-nowrap font-bold underline decoration-[#F5F2ED]/40 underline-offset-4 hover:decoration-[#F5F2ED]"
          >
            {WEBINAR_LINK_WORDS}
            <span className="sr-only"> (נפתח בחלון חדש)</span>
          </a>
        </p>
      ))}
    </div>
  );
};

export default WebinarLine;
