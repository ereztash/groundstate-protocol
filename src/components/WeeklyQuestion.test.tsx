import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { axe } from "vitest-axe";
import WeeklyQuestion from "@/components/WeeklyQuestion";
import { WEEKLY_WORDS } from "@/lib/weekly";

const script = readFileSync(join(process.cwd(), "apps-script", "Code.gs"), "utf8");
const answer = (success: boolean) =>
  vi.fn().mockResolvedValue({ ok: true, json: async () => ({ success }) });
const show = () => render(<MemoryRouter><WeeklyQuestion /></MemoryRouter>);
const send = (email: string) => {
  fireEvent.change(screen.getByRole("textbox"), { target: { value: email } });
  fireEvent.click(screen.getByRole("button"));
};

describe("weekly question sign up", () => {
  beforeEach(() => vi.unstubAllGlobals());

  it("sends the address as a weekly sign up, never as a lead", async () => {
    const f = answer(true);
    vi.stubGlobal("fetch", f);
    show();
    send(" dana@example.com ");
    await screen.findByText(/כמעט סיימנו/);
    const body = JSON.parse(f.mock.calls[0][1].body);
    expect(body).toMatchObject({ kind: "weekly", email: "dana@example.com", company: "" });
    expect(body).not.toHaveProperty("fullName");
  });

  it("does not say it worked when the script did not keep the address", async () => {
    vi.stubGlobal("fetch", answer(false));
    show();
    send("dana@example.com");
    await screen.findByText(/לא נקלטה/);
    expect(screen.queryByText(/כמעט סיימנו/)).toBeNull();
  });

  it("stops a broken address before it is sent", async () => {
    const f = answer(true);
    vi.stubGlobal("fetch", f);
    show();
    send("dana@example");
    await waitFor(() => expect(screen.getByRole("textbox")).toHaveAttribute("aria-invalid", "true"));
    expect(f).not.toHaveBeenCalled();
  });

  it("has no accessibility violations", async () => {
    const { container } = show();
    expect((await axe(container)).violations).toEqual([]);
  });
});

/** Runs doPost of the real Code.gs against stand-ins for Google's services. */
function runScript(post: object, props: Record<string, string> = {}) {
  const mails: unknown[][] = [];
  const tabs: Record<string, unknown[][]> = { Leads: [["h"]] };
  const sheet = (n: string) => ({
    getName: () => n,
    getLastRow: () => tabs[n].length,
    appendRow: (r: unknown[]) => tabs[n].push(r),
  });
  const ss = {
    getSheetByName: (n: string) => (tabs[n] ? sheet(n) : null),
    getSheets: () => Object.keys(tabs).map(sheet),
    getNumSheets: () => Object.keys(tabs).length,
    insertSheet: (n: string) => { tabs[n] = []; return sheet(n); },
  };
  const out = new Function(
    "SpreadsheetApp", "MailApp", "PropertiesService", "LockService", "ContentService", "Utilities", "Session", "post",
    `${script}\nreturn doPost({ postData: { contents: JSON.stringify({ secret: SECRET_TOKEN, ...post }) } });`,
  )(
    { getActiveSpreadsheet: () => ss },
    { sendEmail: (...a: unknown[]) => mails.push(a) },
    { getScriptProperties: () => ({ getProperty: (k: string) => props[k] ?? null, setProperty: (k: string, v: string) => { props[k] = v; } }) },
    { getScriptLock: () => ({ waitLock: () => {}, releaseLock: () => {} }) },
    { createTextOutput: (t: string) => ({ setMimeType: () => JSON.parse(t) }), MimeType: { JSON: "" } },
    { formatDate: () => "1" },
    { getScriptTimeZone: () => "" },
    post,
  );
  return { out, mails, tabs };
}

describe("the script behind it", () => {
  it("keeps the same words the reader saw", () => {
    expect(script).toContain(`"${WEEKLY_WORDS}"`);
  });

  it("writes to its own tab and mails only the owner, with no lead alert or reply promise", () => {
    const { out, mails, tabs } = runScript({ kind: "weekly", email: "dana@example.com", page: "/about" });
    expect(out).toEqual({ success: true });
    expect(tabs.Leads).toHaveLength(1);
    expect(tabs.Weekly[1].slice(1)).toEqual(["dana@example.com", "/about", WEEKLY_WORDS]);
    expect(mails).toHaveLength(1);
    expect(mails[0][1]).toBe("נרשם לשאלה השבועית [corsys-weekly]");
    expect(mails[0][2]).toContain("email: dana@example.com\npage: /about\n");
  });

  it("refuses a broken address, a second line in the page, and more than the day allows", () => {
    expect(runScript({ kind: "weekly", email: "x" }).out).toEqual({ success: false });
    const { mails } = runScript({ kind: "weekly", email: "a@b.co", page: "/x\nemail: z@z.co" });
    expect(mails[0][2]).toContain("page: /\n");
    const full = runScript({ kind: "weekly", email: "a@b.co" }, { weeklyCount_1: "40" });
    expect(full.out).toEqual({ success: false });
    expect(full.mails).toHaveLength(0);
  });

  it("drops a filled honeypot, and leaves a lead as it was", () => {
    expect(runScript({ kind: "weekly", email: "a@b.co", company: "x" }).mails).toHaveLength(0);
    const lead = runScript({ fullName: "Dana", email: "a@b.co" });
    expect(lead.tabs.Leads).toHaveLength(2);
    expect(lead.mails).toHaveLength(2);
  });
});
