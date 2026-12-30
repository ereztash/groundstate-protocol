import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { trackCtaClick, trackEvent } from "@/lib/analytics";
import { FIRST_Q, LIMIT, readSaved, saveFirstAnswer, savedAtHome } from "@/lib/bidulSheet";
import "@/components/worksheet.css";

/**
 * The first of the five questions, answered on the home page itself
 * (30.12.2026). Until then the page only linked to /bidul, so a visitor had to
 * decide to leave before getting anything.
 *
 * What comes back is about their own sentence: the general words in it, large,
 * under the wavy line a proofreader draws. On /bidul the first answer is left
 * alone, since four more questions follow; here it stands by itself, so it has
 * to give something back. As there, the page never writes a word for the
 * reader, there is no model and no server, and the counted event carries no
 * text. The sheet is masked from session recording.
 *
 * The word list is fetched when the field is first touched, so the page's
 * first load stays as it was. One step on at a time: the plain link until
 * something is written, then the quiet button. The filled button stays the
 * booking's.
 */

/** Long enough to be a sentence about work, not a first keystroke. */
const ENOUGH = 12;
/** After the hand stops, so the answer does not change under it. */
const PAUSE = 600;

type Finder = (text: string) => string[];

const FirstQuestion = () => {
  const [text, setText] = useState("");
  const [further, setFurther] = useState(false);
  /** The general words found, or null while there is nothing to say yet. */
  const [words, setWords] = useState<string[] | null>(null);
  const [find, setFind] = useState<Finder | null>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const counted = useRef(false);

  const load = () => {
    if (find) return;
    void import("@/lib/generalWords").then((m) => setFind(() => m.uniqueGeneralWords));
  };

  // After the first paint, so the prerendered page and the first client render
  // are the same empty field.
  useEffect(() => {
    const saved = savedAtHome(readSaved());
    setFurther(saved.further);
    if (saved.first.trim() !== "") {
      setText(saved.first);
      void import("@/lib/generalWords").then((m) => setFind(() => m.uniqueGeneralWords));
    }
  }, []);

  useEffect(() => {
    const el = field.current;
    if (el && el.scrollHeight > 0) {
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight}px`;
    }
    if (!find || text.trim().length < ENOUGH) {
      setWords(null);
      return;
    }
    const wait = window.setTimeout(() => setWords(find(text)), PAUSE);
    return () => window.clearTimeout(wait);
  }, [text, find]);

  const onType = (next: string) => {
    setText(next);
    saveFirstAnswer(next);
    if (!counted.current && next.trim().length >= ENOUGH) {
      counted.current = true;
      trackEvent("bidul_home_answer");
    }
  };

  if (further) {
    return (
      <div className="ld-plain p-6 sm:p-8">
        <h3 className="bd-q">התחלתם כבר את חמש השאלות.</h3>
        <p className="mt-2 leading-relaxed text-foreground">מה שכתבתם מחכה לכם בדפדפן הזה.</p>
        <Link
          to="/bidul/#sheet"
          onClick={() => trackCtaClick("bidul_home")}
          className="ld-cta ld-cta--quiet mt-6 w-full sm:w-auto"
        >
          להמשיך מאיפה שעצרתם
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="ld-plain p-6 sm:p-8" data-clarity-mask="true">
      <p className="text-sm font-bold text-primary">
        הראשונה מחמש שאלות שאני שואל בפגישה. אפשר לענות כאן.
      </p>
      <h3 id="first-question" className="bd-q mt-2">
        {FIRST_Q.ask}
      </h3>
      <p id="first-question-why" className="mt-2 text-sm leading-relaxed text-muted-foreground">
        אפשר להדביק מהפרופיל או מהאתר. אסמן לכם מילים שגם מישהו אחר מהתחום היה
        כותב.
      </p>

      <textarea
        ref={field}
        className="bd-field"
        data-lines="2"
        rows={2}
        maxLength={LIMIT}
        value={text}
        placeholder="כתבו או הדביקו כאן"
        onFocus={load}
        onChange={(e) => onType(e.target.value)}
        aria-labelledby="first-question"
        aria-describedby="first-question-why"
      />

      <div role="status" aria-live="polite">
        {words !== null && words.length > 0 && (
          <div className="ld-in mt-6">
            <p className="flex flex-wrap gap-x-6 gap-y-2 font-heading text-2xl font-bold leading-relaxed text-foreground">
              {words.map((w) => (
                <span key={w} className="bd-general">
                  {w}
                </span>
              ))}
            </p>
            <p className="mt-2 leading-relaxed text-foreground">
              גם מישהו אחר מהתחום היה כותב את זה. מה זה אומר אצלכם, בדוגמה אחת?
            </p>
          </div>
        )}
        {words !== null && words.length === 0 && (
          <p className="ld-in mt-6 leading-relaxed text-foreground">
            לא מצאתי כאן אף מילה מהרשימה שלי. בשאלה הבאה בודקים מה לקוח אחד היה
            אומר על זה.
          </p>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
        {text.trim() === "" ? (
          <Link
            to="/bidul/"
            onClick={() => trackCtaClick("bidul_home")}
            className="ld-link inline-block font-semibold"
          >
            לחמש השאלות
          </Link>
        ) : (
          <Link
            to="/bidul/#sheet"
            onClick={() => trackCtaClick("bidul_home")}
            className="ld-cta ld-cta--quiet w-full sm:w-auto"
          >
            לשאלה השנייה
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          </Link>
        )}
        <p className="text-sm leading-relaxed text-muted-foreground">
          מה שכתבתם נשאר בדפדפן שלכם.
        </p>
      </div>
    </div>
  );
};

export default FirstQuestion;
