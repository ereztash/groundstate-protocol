import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { EMPTY, FIRST_Q, KEY, readSaved, type State } from "@/lib/bidulSheet";
import * as analytics from "@/lib/analytics";
import FirstQuestion from "./FirstQuestion";

const show = () =>
  render(
    <MemoryRouter>
      <FirstQuestion />
    </MemoryRouter>,
  );

const write = (text: string) => {
  const field = screen.getByRole("textbox", { name: FIRST_Q.ask });
  fireEvent.focus(field);
  fireEvent.change(field, { target: { value: text } });
};

const keep = (part: Partial<State>) =>
  window.localStorage.setItem(KEY, JSON.stringify({ ...EMPTY, ...part }));

beforeEach(() => {
  window.localStorage.clear();
  vi.restoreAllMocks();
});

describe("the first question on the home page", () => {
  it("hands back the general words from the reader's own sentence", async () => {
    show();
    write("אני יועצת מקצועית עם ניסיון רב");
    expect(await screen.findByText("מקצועית", {}, { timeout: 4000 })).toHaveClass("bd-general");
    expect(screen.getByText(/בדוגמה אחת/)).toBeInTheDocument();
  });

  it("says so when it found none, and claims nothing about the sentence", async () => {
    show();
    write("אני תופרת שמלות כלה מבדים של סבתא");
    expect(
      await screen.findByText(/לא מצאתי כאן אף מילה מהרשימה שלי/, {}, { timeout: 4000 }),
    ).toBeInTheDocument();
  });

  it("keeps the answer, so /bidul opens on the second question", () => {
    show();
    write("אני תופרת שמלות כלה");
    const saved = readSaved();
    expect(saved?.route).toBe("five");
    expect(saved?.step).toBe(1);
    expect(saved?.answers[0]).toBe("אני תופרת שמלות כלה");
    const next = screen.getByRole("link", { name: "לשאלה השנייה" });
    expect(next.getAttribute("href")).toBe("/bidul/#sheet");
    // The filled button on this page is the booking's alone.
    expect(next).toHaveClass("ld-cta--quiet");
  });

  it("leaves nothing behind when the field is emptied", () => {
    show();
    write("אני תופרת שמלות כלה");
    write("");
    expect(window.localStorage.getItem(KEY)).toBeNull();
  });

  it("opens with the first answer when only that one was written", () => {
    keep({ route: "five", step: 1, answers: ["כבר כתבתי את זה", "", "", ""] });
    show();
    expect(screen.getByRole("textbox")).toHaveValue("כבר כתבתי את זה");
  });

  it.each<[string, Partial<State>]>([
    ["a second answer", { route: "five", step: 2, answers: ["א", "ב", "", ""] }],
    ["the short way", { route: "one", quick: "לקוחה אחת" }],
    ["a finished sentence", { route: "five", step: 4, sentence: "משפט" }],
  ])("never writes over a sheet that already has %s", (_, part) => {
    keep(part);
    const before = window.localStorage.getItem(KEY);
    show();
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.getByRole("link", { name: "להמשיך מאיפה שעצרתם" })).toBeInTheDocument();
    expect(window.localStorage.getItem(KEY)).toBe(before);
  });

  it("counts one answer once, and never what was written", () => {
    const sent = vi.spyOn(analytics, "trackEvent").mockImplementation(() => {});
    show();
    write("אני תופרת שמלות");
    write("אני תופרת שמלות כלה");
    expect(sent.mock.calls).toEqual([["bidul_home_answer"]]);
  });
});
