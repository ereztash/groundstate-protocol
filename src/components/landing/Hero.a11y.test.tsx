import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { axe } from "vitest-axe";
import { MemoryRouter } from "react-router-dom";
import { TooltipProvider } from "@/components/ui/tooltip";
import Hero from "./Hero";
import { DiagnosticFormProvider } from "./DiagnosticFormProvider";

// Hero's CTA now routes through the provider so the lead records which entry
// point it came from, rather than scrolling to the form anonymously.
const renderHero = () =>
  render(
    <MemoryRouter>
      <TooltipProvider>
        <DiagnosticFormProvider>
          <Hero />
        </DiagnosticFormProvider>
      </TooltipProvider>
    </MemoryRouter>
  );

describe("Hero accessibility", () => {
  it("has no detectable a11y violations (axe)", async () => {
    const { container } = renderHero();
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("portrait image has a meaningful, non-empty alt", () => {
    const { container } = renderHero();
    const imgs = Array.from(container.querySelectorAll('img[src*="portrait"]'));
    expect(imgs.length).toBeGreaterThan(0);
    const alts = imgs.map((img) => (img.getAttribute("alt") ?? "").trim());
    // Exactly one portrait is described, so a screen reader hears it once
    const described = alts.filter((alt) => alt.length > 10);
    expect(described).toHaveLength(1);
    // Must not be a generic placeholder
    expect(described[0].toLowerCase()).not.toMatch(/^(image|picture|photo|תמונה)$/);
    // Any other copy (the small face beside the name on a phone) is marked decorative
    imgs.forEach((img) => expect(img.hasAttribute("alt")).toBe(true));
    expect(alts.filter((alt) => alt.length > 0 && alt.length <= 10)).toHaveLength(0);
  });

  it("does not misuse aria-hidden on focusable or labeled elements", () => {
    const { container } = renderHero();
    const hidden = container.querySelectorAll('[aria-hidden="true"]');
    hidden.forEach((el) => {
      // No interactive descendants inside aria-hidden subtrees
      const focusable = el.querySelectorAll(
        'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      expect(focusable.length).toBe(0);
      // Image alt must not live inside an aria-hidden subtree
      expect(el.querySelector("img[alt]")).toBeNull();
    });
  });
});