import { test, expect } from "@playwright/test";

/**
 * 3.12: on a 1714px screen the English home page's "What happens after a
 * month" section put its paragraph in a strip at the far side, because an
 * `auto` grid column grew to the English title's full width. Every unit test
 * passed and so did the screenshots taken at 1280. This test opens each paired
 * page at a wide width and fails when a paragraph of real text is narrower
 * than a readable line.
 */
const WIDE = { width: 1714, height: 1000 };
// The squeezed lines were 123px wide. The narrowest cards on purpose (four
// pain cards on the home page, three columns in the stage stepper) are 223px.
const MIN_WIDTH = 160;
const MIN_CHARS = 60;
const PAGES = ["/", "/en/", "/protocol/", "/en/protocol/", "/about/", "/en/about/"];

for (const path of PAGES) {
  test(`no squeezed paragraph on a wide screen: ${path}`, async ({ page }) => {
    await page.setViewportSize(WIDE);
    await page.goto(path);
    await page.locator("main").waitFor({ state: "visible", timeout: 10_000 });
    const narrow = await page.evaluate(
      ({ minWidth, minChars }) =>
        Array.from(document.querySelectorAll("main p"))
          .map((p) => ({ text: (p.textContent || "").trim(), width: p.getBoundingClientRect().width }))
          .filter((p) => p.width > 0 && p.text.length >= minChars && p.width < minWidth)
          .map((p) => `${Math.round(p.width)}px: ${p.text.slice(0, 60)}`),
      { minWidth: MIN_WIDTH, minChars: MIN_CHARS },
    );
    expect(narrow).toEqual([]);
  });
}
