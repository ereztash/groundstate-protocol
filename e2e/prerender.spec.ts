import { test, expect } from "@playwright/test";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

/**
 * The prerendered HTML is what a crawler and a JS-less visitor read, so a route
 * that captures as an empty shell is invisible rather than merely degraded.
 *
 * This reads dist/ directly instead of driving a browser: the question is what
 * was written to disk, and a browser would hydrate the page and hide the very
 * failure being tested.
 *
 * The failure this guards against actually happened. With a relative base, a
 * nested route resolved "./assets/..." against its own directory, the dev server
 * answered with the SPA fallback, the module script was rejected on MIME type,
 * React never mounted, and the capture timed out on a #root that stayed empty.
 */

const DIST = join(process.cwd(), "dist");

const ROUTES = [
  // Tracks the hero H1, which is the deepest thing on the landing page that
  // only exists if React mounted and rendered. Was "תרגום מומחיות מקצועית",
  // the previous headline; update this string whenever that headline changes.
  { path: "", depth: 0, mustContain: "והקושי הוא למכור אותה" },
  { path: "en", depth: 1, mustContain: "the hard part is selling it" },
  { path: "protocol", depth: 1, mustContain: "ארבעה שלבים" },
  { path: "about", depth: 1, mustContain: "COR-SYS" },
  { path: "bidul", depth: 1, mustContain: "חמש השאלות" },
  { path: "bidul/prompt", depth: 2, mustContain: "להעתיק את הנוסח" },
  { path: "en/bidul/prompt", depth: 3, mustContain: "Copy the text" },
  { path: "privacy", depth: 1, mustContain: "פרטיות" },
  { path: "accessibility", depth: 1, mustContain: "הצהרת נגישות" },
  { path: "insights", depth: 1, mustContain: "תובנות" },
  { path: "insights/anatomy-of-a-mistake", depth: 2, mustContain: "COR-SYS" },
];

/**
 * Byte floor for "this is a page, not a shell". The empty shell is ~10 kB on
 * the landing page. Every other route has the landing JSON-LD trimmed off by
 * prerender.mjs, which takes its shell to ~5.5 kB and /privacy, the smallest
 * real page, to ~11.5 kB (measured 2026-09-29), so those get a lower floor.
 */
const MIN_BYTES_LANDING = 12_000;
const MIN_BYTES_ROUTE = 8_000;

test.describe("prerendered output", () => {
  for (const route of ROUTES) {
    test(`/${route.path} is captured with real content`, () => {
      const file = join(DIST, route.path, "index.html");
      expect(existsSync(file), `${file} was not written`).toBe(true);

      const html = readFileSync(file, "utf8");
      const floor = route.depth === 0 ? MIN_BYTES_LANDING : MIN_BYTES_ROUTE;
      expect(
        html.length,
        `/${route.path} looks like an empty shell (${html.length} bytes)`
      ).toBeGreaterThan(floor);

      // The mounted app, not just the container element. Any element, not
      // `<div` specifically: the landing page opens on its skip link.
      expect(html).toMatch(/id="root"><[a-z]/);
      expect(html).toContain(route.mustContain);
    });

    test(`/${route.path} carries no capture-server URLs`, () => {
      // The test below filters absolute URLs out before validating, on the
      // reasoning that a CDN or font host is not ours to resolve. That filter
      // also swallows the case where the absolute host is the prerender's own
      // throwaway capture server, which is what a relative-base build produces
      // for every runtime-injected modulepreload: hrefs at
      // http://127.0.0.1:<port>/assets/..., dead for any visitor and blocked as
      // mixed content over https. The suite stayed green through all of it.
      //
      // Live deploys set an absolute base and were never affected, so this is a
      // guard on the relative-base path rather than a fix for something that
      // was published. The point stands either way: nothing was watching.
      //
      // The scope of a guard is part of the guard. Loopback and unresolvable
      // relative-to-nobody hosts are ours, and they are checked here.
      const html = readFileSync(join(DIST, route.path, "index.html"), "utf8");
      const local = [...html.matchAll(/\s(?:src|href)="([^"]+)"/g)]
        .map((m) => m[1])
        .filter((u) => /^https?:\/\/(127\.0\.0\.1|localhost|0\.0\.0\.0)(:|\/)/.test(u));

      expect(
        local,
        `/${route.path} references the machine that built it, not the host that serves it`
      ).toEqual([]);
    });

    test(`/${route.path} carries only the structured data it shows`, () => {
      // index.html holds the landing page's JSON-LD, and every route used to
      // inherit it: /privacy advertised offers, reviews and an FAQ it does not
      // render. prerender.mjs now trims it off every route but "/".
      const html = readFileSync(join(DIST, route.path, "index.html"), "utf8");
      const landingOnly = /"@type":"(Service|Review|VideoObject|FAQPage)"/;
      if (route.depth === 0) expect(html).toMatch(landingOnly);
      else expect(html).not.toMatch(landingOnly);
    });

    test(`/${route.path} points at assets that exist from its own depth`, () => {
      const html = readFileSync(join(DIST, route.path, "index.html"), "utf8");
      const refs = [...html.matchAll(/\s(?:src|href)="([^"]+\.(?:js|css))"/g)]
        .map((m) => m[1])
        .filter((u) => !/^https?:|^\/\//.test(u));

      expect(refs.length, "no local asset references found").toBeGreaterThan(0);

      for (const ref of refs) {
        // Relative refs must climb exactly as far as the route is deep.
        if (ref.startsWith("./") || ref.startsWith("../")) {
          const climbed = (ref.match(/\.\.\//g) || []).length;
          expect(
            climbed,
            `${ref} on /${route.path} climbs ${climbed} levels, needs ${route.depth}`
          ).toBe(route.depth);
        }
        const resolved = join(DIST, route.path, ref);
        expect(existsSync(resolved), `${ref} does not resolve from /${route.path}`).toBe(
          true
        );
      }
    });
  }

  // A closed accordion answer used to be absent until a script opened it
  // (27.11.2026 check: 7 of 9 English answers missing from the HTML). Native
  // details keep every answer in the file, closed or not.
  test("/en carries every FAQ answer before any script runs", () => {
    const html = readFileSync(join(DIST, "en", "index.html"), "utf8");
    const faq = html.slice(html.indexOf('id="faq"'));
    expect(faq.length, "no #faq section on /en").toBeGreaterThan(0);
    const details = faq.match(/<details[\s\S]*?<\/details>/g) ?? [];
    expect(details.length).toBeGreaterThanOrEqual(8);
    for (const d of details) {
      expect(d).toMatch(/<summary[\s\S]*?<h3[^>]*>[^<]{8,}\?<\/h3>/);
      expect(d).toMatch(/<p[^>]*>[^<]{30,}/);
    }
    for (const answer of [
      "Mapping five specific decision makers",
      "for the whole program, in two payments of",
      "I refund the payment in full",
    ]) {
      expect(faq).toContain(answer);
    }
  });

  // The Hebrew home page folded all but two answers on 4.12. Same guarantee:
  // every folded answer is still in the file, and the two open ones stay open.
  test("the home page carries every FAQ answer before any script runs", () => {
    const html = readFileSync(join(DIST, "index.html"), "utf8");
    const faq = html.slice(html.indexOf('id="faq"'), html.indexOf("</section>", html.indexOf('id="faq"')));
    expect(faq.length, "no #faq section on /").toBeGreaterThan(0);
    const details = faq.match(/<details[\s\S]*?<\/details>/g) ?? [];
    expect(details.length).toBeGreaterThanOrEqual(7);
    for (const d of details) {
      expect(d).toMatch(/<summary[\s\S]*?<h3[^>]*>[^<]{8,}\?<\/h3>/);
      expect(d).toMatch(/<p[^>]*>[^<]{30,}/);
    }
    const open = faq.replace(/<details[\s\S]*?<\/details>/g, "");
    expect((open.match(/<h3/g) ?? []).length).toBe(2);
  });
});
