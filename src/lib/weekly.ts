import { APPS_SCRIPT_URL, SECRET_TOKEN } from "@/lib/web3forms";

/**
 * The words a reader agrees to. The same sentence as the box on the event page
 * and as WEEKLY_WORDS in apps-script/Code.gs, where it is kept beside the
 * address as the record of what was asked; WeeklyQuestion.test.tsx holds the two equal.
 */
export const WEEKLY_WORDS =
  "שלחו לי פעם בשבוע במייל שאלה אחת ששאלו את ארז בשיחה, והתשובה שלו";

export const isEmail = (v: string) =>
  v.length <= 120 && /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(v);

/** Sends one sign up. True only when the script answered that it kept it. */
export async function signUpWeekly(email: string, company: string): Promise<boolean> {
  try {
    // text/plain, as in submitForm: no CORS preflight against script.google.com.
    const res = await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        secret: SECRET_TOKEN,
        kind: "weekly",
        email,
        page: window.location.pathname,
        company,
      }),
    });
    const json = (await res.json()) as { success?: boolean };
    return res.ok && json?.success === true;
  } catch {
    return false;
  }
}
