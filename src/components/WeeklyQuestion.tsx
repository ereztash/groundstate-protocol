import { useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { trackEvent } from "@/lib/analytics";
import { LINKEDIN_NEWSLETTER_URL, LINKEDIN_SUBSCRIBERS_HE } from "@/lib/contact";
import { isEmail, signUpWeekly, WEEKLY_WORDS } from "@/lib/weekly";

/**
 * One field and one button in the footer: the weekly question by mail.
 * Colors are the footer's own, hard-coded for the same reason (SiteFooter), and
 * inline, because the stylesheet sits at its size ceiling (check-budget.mjs).
 */
const FIELD = { background: "transparent", borderColor: "#D2D0DB", color: "#F5F2ED" };
const BUTTON = { background: "#F5F2ED", color: "#1C1C2E" };

type State = "idle" | "sending" | "done" | "invalid" | "failed";

const ERRORS: Partial<Record<State, string>> = {
  invalid: "הכתובת לא נראית תקינה. כדאי לבדוק אותה ולנסות שוב.",
  failed: "ההרשמה לא נקלטה. אפשר לנסות שוב בעוד רגע.",
};

const WeeklyQuestion = () => {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<State>("idle");
  const trap = useRef<HTMLInputElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const error = ERRORS[state];

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (state === "sending") return;
    const to = email.trim();
    if (!isEmail(to)) {
      setState("invalid");
      input.current?.focus();
      return;
    }
    setState("sending");
    const ok = await signUpWeekly(to, trap.current?.value ?? "");
    if (ok) trackEvent("weekly_signup");
    setState(ok ? "done" : "failed");
  };

  return (
    <section aria-labelledby="weekly-title" className="max-w-2xl">
      <h2 id="weekly-title" className="font-heading text-lg font-black">
        השאלה השבועית
      </h2>
      <div role="status">
        {state === "done" && (
          <p className="mt-2 text-base leading-relaxed">
            כמעט סיימנו. בקרוב יגיע אליכם מייל קצר, וההרשמה נכנסת כשעונים עליו ״כן״.
          </p>
        )}
      </div>
      {state !== "done" && (
        <form onSubmit={onSubmit} noValidate className="mt-2">
          <label htmlFor="weekly-email" className="block text-base leading-relaxed">
            {WEEKLY_WORDS}.
          </label>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              ref={input}
              id="weekly-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              dir="ltr"
              placeholder="name@example.com"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setState("idle");
              }}
              aria-invalid={state === "invalid"}
              aria-describedby="weekly-note"
              className="h-12 w-full rounded-md border px-4 text-base"
              style={FIELD}
            />
            <button
              type="submit"
              disabled={state === "sending"}
              className="h-12 whitespace-nowrap rounded-md px-6 font-bold"
              style={BUTTON}
            >
              {state === "sending" ? "נשלח..." : "להירשם"}
            </button>
          </div>
          <div
            aria-hidden="true"
            className="sr-only"
          >
            <label>
              אל תמלאו שדה זה
              <input type="text" name="company" tabIndex={-1} autoComplete="off" ref={trap} defaultValue="" />
            </label>
          </div>
          <p role="alert" className="mt-2 text-sm font-bold">
            {error}
          </p>
          <p className="mt-2 text-sm leading-relaxed">
            השאלה יוצאת גם בלינקדאין, ושם יש לה{" "}
            <a
              href={LINKEDIN_NEWSLETTER_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("cta_click", { cta_name: "newsletter_footer" })}
              className="underline underline-offset-4"
            >
              {LINKEDIN_SUBSCRIBERS_HE}
              <span className="sr-only"> (נפתח בלינקדאין)</span>
            </a>
            .
          </p>
          <p id="weekly-note" className="mt-2 text-xs leading-relaxed text-[#D2D0DB]">
            להפסקה מספיק לענות למייל ״הסר״.{" "}
            <Link to="/privacy" className="underline underline-offset-4">
              מה נשמר ולמה
            </Link>
          </p>
        </form>
      )}
    </section>
  );
};

export default WeeklyQuestion;
