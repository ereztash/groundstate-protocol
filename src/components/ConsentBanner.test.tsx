import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ConsentBanner from "./ConsentBanner";

// A rendered page (<main>) with no #hero, so the banner asks straight away.
const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <main />
      <ConsentBanner />
    </MemoryRouter>
  );

describe("ConsentBanner speaks the page's language", () => {
  beforeEach(() => window.localStorage.clear());

  it("is English and left to right on /en, and links the English policy", () => {
    renderAt("/en");
    const region = screen.getByRole("region", { name: "Consent to analytics tools" });
    expect(region.getAttribute("lang")).toBe("en");
    expect(region.getAttribute("dir")).toBe("ltr");
    expect(region.textContent).toContain("They load only after you accept.");
    expect(screen.getByRole("button", { name: "Accept" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Decline" })).toBeInTheDocument();
    const policy = screen.getByRole("link", { name: "Privacy policy" });
    expect(policy.getAttribute("href")).toBe("/en/privacy/");
    expect(region.textContent).not.toMatch(/[֐-׿]/);
  });

  it("stays Hebrew and right to left everywhere else", () => {
    for (const path of ["/", "/bidul", "/english-not-a-route"]) {
      const { unmount } = renderAt(path);
      const region = screen.getByRole("region", { name: "הסכמה לשימוש בכלי ניתוח" });
      expect(region.getAttribute("dir")).toBe("rtl");
      expect(screen.getByRole("button", { name: "אישור" })).toBeInTheDocument();
      expect(screen.getByRole("link", { name: "מדיניות הפרטיות" }).getAttribute("href")).toBe("/privacy/");
      unmount();
    }
  });

  it("waits for a lazy page to render before deciding it has no hero", () => {
    // 5.12: /bidul loads lazily, so at first there was no #hero to wait for,
    // and the banner covered the page's button on short phones.
    vi.useFakeTimers();
    try {
      render(
        <MemoryRouter initialEntries={["/bidul"]}>
          <ConsentBanner />
        </MemoryRouter>
      );
      expect(screen.queryByRole("region")).toBeNull();
      act(() => {
        vi.advanceTimersByTime(2200);
      });
      expect(screen.getByRole("region", { name: "הסכמה לשימוש בכלי ניתוח" })).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("stays away once a choice is stored", () => {
    window.localStorage.setItem("cor-sys-consent-v1", "denied");
    renderAt("/en");
    expect(screen.queryByRole("region")).toBeNull();
  });
});
