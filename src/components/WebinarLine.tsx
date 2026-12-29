import { useEffect, useState } from "react";
import { nextWebinar, WEBINAR_LINK_WORDS } from "@/lib/webinar";

const LONGEST_TIMER = 2 ** 31 - 1; // setTimeout fires at once past this

/**
 * One line above the weekly question: the next webinar and its sign up page.
 * Nothing when there is none. A page left open drops the line at the start too.
 */
const WebinarLine = () => {
  const [webinar, setWebinar] = useState(() => nextWebinar());

  useEffect(() => {
    if (!webinar) return;
    const left = Date.parse(webinar.start) - Date.now();
    if (left > LONGEST_TIMER) return;
    const timer = setTimeout(() => setWebinar(nextWebinar()), Math.max(left, 0));
    return () => clearTimeout(timer);
  }, [webinar]);

  if (!webinar) return null;
  return (
    <p className="mb-10 max-w-2xl text-lg leading-relaxed">
      {webinar.text}{" "}
      <a
        href={webinar.url}
        target="_blank"
        rel="noopener noreferrer"
        className="whitespace-nowrap font-bold underline decoration-[#F5F2ED]/40 underline-offset-4 hover:decoration-[#F5F2ED]"
      >
        {WEBINAR_LINK_WORDS}
        <span className="sr-only"> (נפתח בחלון חדש)</span>
      </a>
    </p>
  );
};

export default WebinarLine;
