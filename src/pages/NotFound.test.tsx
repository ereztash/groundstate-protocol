import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import NotFound from "./NotFound";

/** A wrong address answers in the language of its path (3.12). */
describe("404 in the language of the address", () => {
  it("under /en/: English, left to right, back to /en/", () => {
    const { getByRole } = render(
      <MemoryRouter initialEntries={["/en/no-such-page"]}>
        <NotFound />
      </MemoryRouter>
    );
    expect(getByRole("heading", { level: 1 }).textContent).toBe("Page not found");
    expect(getByRole("link", { name: "Back to the home page" }).getAttribute("href")).toBe("/en/");
    expect(document.documentElement.lang).toBe("en");
    expect(document.documentElement.dir).toBe("ltr");
  });

  it("anywhere else: Hebrew, back to /", () => {
    const { getByRole } = render(
      <MemoryRouter initialEntries={["/no-such-page"]}>
        <NotFound />
      </MemoryRouter>
    );
    expect(getByRole("heading", { level: 1 }).textContent).toBe("הדף לא נמצא");
    expect(getByRole("link", { name: "חזרה לעמוד הבית" }).getAttribute("href")).toBe("/");
    expect(document.documentElement.lang).toBe("he");
  });

  it("names itself in the tab and asks to stay out of the index (31.12)", () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={["/no-such-page"]}>
        <NotFound />
      </MemoryRouter>
    );
    expect(document.title).toBe("הדף לא נמצא | COR-SYS");
    expect(document.head.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("noindex");
    unmount();
    expect(document.title).not.toBe("הדף לא נמצא | COR-SYS");
  });

  it("/english is not under /en/", () => {
    const { getByRole } = render(
      <MemoryRouter initialEntries={["/english"]}>
        <NotFound />
      </MemoryRouter>
    );
    expect(getByRole("heading", { level: 1 }).textContent).toBe("הדף לא נמצא");
  });
});
