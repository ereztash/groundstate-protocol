import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, extname, relative, sep } from "node:path";
import { walk, stripComments } from "./copyScan";

/**
 * The operator's own blind spot, written as checks (29.11): small execution
 * slips that nobody sees until the page is live. Spacing off the grid, physical
 * left/right classes on a right-to-left site, centred paragraphs, a new corner
 * radius per component, and a key or endpoint typed straight into the code.
 *
 * Two kinds of rule. A ban fails on the first offender, for rules the code
 * already keeps. A ratchet fails only when a count grows past its baseline, for
 * rules the existing code breaks in many places: rewriting 300 spacing classes
 * at once would move the whole layout, so the debt can only shrink. When a
 * change lowers a count, lower the baseline in the same commit.
 *
 * Palette and fonts are not checked here. They are decided in the brand book
 * and checked there.
 */
const ROOT = process.cwd();
const rel = (f: string) => relative(ROOT, f).split(sep).join("/");
const SELF = "designRules.test.ts";

const code = walk(join(ROOT, "src"))
  .filter((f) => [".ts", ".tsx"].includes(extname(f)) && !f.endsWith(SELF))
  .filter((f) => !/\.(test|spec)\.tsx?$/.test(f))
  .map((f) => ({ file: rel(f), text: stripComments(readFileSync(f, "utf8")) }));

/** Every class-like token with its variant prefixes split off: `md:rtl:ms-2` → variants [md, rtl], base ms-2. */
function tokens(text: string): { variants: string[]; base: string; file?: string }[] {
  return text
    .split(/[\s"'`{}(),;]+/)
    .filter(Boolean)
    .map((t) => {
      const parts = t.split(":");
      return { variants: parts.slice(0, -1), base: parts[parts.length - 1] };
    });
}

function collect(match: (base: string, variants: string[]) => boolean): string[] {
  const out: string[] = [];
  for (const { file, text } of code) {
    for (const t of tokens(text)) if (match(t.base, t.variants)) out.push(`${file}  ${[...t.variants, t.base].join(":")}`);
  }
  return out;
}

const PHYSICAL =
  /^-?(ml|mr|pl|pr|left|right|border-l|border-r|rounded-l|rounded-r|rounded-tl|rounded-tr|rounded-bl|rounded-br|scroll-ml|scroll-mr|scroll-pl|scroll-pr)-[\w.[\]/%-]+$|^(text-left|text-right|border-l|border-r|float-left|float-right|rounded-l|rounded-r)$/;
const OFF_GRID =
  /^-?(p|px|py|pt|pb|ps|pe|m|mx|my|mt|mb|ms|me|gap|gap-x|gap-y|space-y|space-x)-(1|3|5|7|9|11|0\.5|1\.5|2\.5|3\.5)$/;
const ARBITRARY_SIZE = /^-?[a-z-]+-\[[\d.]+(px|rem|em)\]$/;
const RADIUS = /^rounded(-(none|sm|md|lg|xl|2xl|3xl|full))?$/;

/** Baselines measured on main, 29.11. Lower them as the debt shrinks; never raise them. */
// 319: 322 after three pr-3 became ps-3, then three off-grid px-5 left with the old button classes.
// 4 tight paragraphs or quotes: 9 on 29.11, then the quotes and role lines went to 1.5 and up. The four left are one-line display leads.
const OFF_GRID_BASELINE = 319;
const ARBITRARY_BASELINE = 35;
const TIGHT_P_BASELINE = 4;
const RADII_IN_USE = ["rounded", "rounded-sm", "rounded-md", "rounded-lg", "rounded-xl", "rounded-2xl", "rounded-full"];

describe("design rules (the operator's blind spot, 29.11)", () => {
  it("scans the site's components", () => {
    expect(code.length).toBeGreaterThan(50);
  });

  it("uses start/end classes, not left/right, so the layout follows the reading direction", () => {
    const off = collect((base, variants) => PHYSICAL.test(base) && !variants.some((v) => v === "rtl" || v === "ltr"));
    expect(off, `use ms-/me-/ps-/pe-/start-/end-/text-start instead:\n${off.join("\n")}`).toEqual([]);
  });

  it("centres a paragraph only when it is a one-line note (text-xs)", () => {
    const off: string[] = [];
    for (const { file, text } of code) {
      for (const m of text.matchAll(/<p\b[^>]*>/g)) {
        const tag = m[0];
        if (/\btext-center\b/.test(tag) && !/\btext-xs\b/.test(tag)) off.push(`${file}  ${tag.replace(/\s+/g, " ").slice(0, 100)}`);
      }
    }
    expect(off, `a Hebrew paragraph reads from the right, use text-start:\n${off.join("\n")}`).toEqual([]);
  });

  it("does not add spacing off the 8px grid", () => {
    const off = collect((base) => OFF_GRID.test(base));
    expect(
      off.length,
      `${off.length} spacing classes off the 8px grid (baseline ${OFF_GRID_BASELINE}). New spacing uses 2, 4, 6, 8, 10, 12, 16.`,
    ).toBeLessThanOrEqual(OFF_GRID_BASELINE);
  });

  it("does not add arbitrary pixel sizes", () => {
    const off = collect((base) => ARBITRARY_SIZE.test(base));
    expect(off.length, `${off.length} arbitrary sizes (baseline ${ARBITRARY_BASELINE}):\n${off.join("\n")}`).toBeLessThanOrEqual(
      ARBITRARY_BASELINE,
    );
  });

  it("has one dark button: every primary action is ld-cta", () => {
    // Folded on 29.11. The home page showed two dark buttons that differed by a
    // pixel of corner and ten of height, and four classes made the same thing.
    const off = collect((base) => /^cta-(warm|warm-lg|action)$/.test(base));
    expect(off, `use ld-cta (or ld-cta ld-cta--sm):\n${off.join("\n")}`).toEqual([]);
  });

  it("does not add a paragraph with tight line height", () => {
    // Hebrew body text needs at least 1.5. A tight <p> or quote is allowed only
    // as a one-line lead; the count of those can shrink, not grow. 29.11: the
    // testimonial quotes and the guarantee went from snug to relaxed.
    const off: string[] = [];
    for (const { file, text } of code) {
      for (const m of text.matchAll(/<(p|blockquote)\b[^>]*>/g)) {
        if (/\bleading-(snug|tight|none)\b/.test(m[0])) off.push(`${file}  ${m[0].replace(/\s+/g, " ").slice(0, 90)}`);
      }
    }
    expect(off.length, `${off.length} tight paragraphs (baseline ${TIGHT_P_BASELINE}):\n${off.join("\n")}`).toBeLessThanOrEqual(
      TIGHT_P_BASELINE,
    );
  });

  it("uses icons, not text arrows, in the interface", () => {
    // 29.11: "←" typed into a link renders in the text font, sits off the
    // baseline and cannot move on hover. Use lucide-react's ArrowLeft (forward
    // in Hebrew) or ArrowRight (back), with aria-hidden.
    const off: string[] = [];
    for (const { file, text } of code) {
      for (const line of text.split("\n")) if (/[←→⟵⟶]/.test(line)) off.push(`${file}  ${line.trim().slice(0, 80)}`);
    }
    expect(off, `replace with <ArrowLeft /> or <ArrowRight />:\n${off.join("\n")}`).toEqual([]);
  });

  // On /protocol the charcoal bands stay charcoal in both themes. Their text took the page's background colour, so in the dark theme it was charcoal on charcoal (29.12).
  it("does not colour text with the page's background, which turns over in the dark theme", () => {
    const off = code.filter(({ text }) => text.includes("text-[hsl(var(--background))]")).map(({ file }) => file);
    expect(off).toEqual([]);
  });

  it("does not add a new corner radius", () => {
    const used = [...new Set(collect((base) => RADIUS.test(base)).map((l) => l.split(/\s+/).pop()!.split(":").pop()!))];
    const added = used.filter((r) => !RADII_IN_USE.includes(r));
    expect(added, `pick one of ${RADII_IN_USE.join(", ")}`).toEqual([]);
  });

  it("keeps keys and endpoints out of the code", () => {
    // The lead form's address and token ship in the public bundle by design,
    // and the repo has no Actions secrets set (checked 29.11), so this fallback
    // is what the live form runs on. Once the secrets are set, delete the
    // fallback and this exemption together.
    const EXEMPT = ["src/lib/web3forms.ts"];
    const PATTERNS = [
      /script\.google\.com\/macros\/s\//,
      /AIza[0-9A-Za-z_-]{30,}/,
      /\bsk-[A-Za-z0-9]{20,}/,
      /\bgh[pousr]_[A-Za-z0-9]{30,}/,
      /["'][0-9a-f]{32,}["']/,
    ];
    const files = [
      ...walk(join(ROOT, "src")).filter((f) => [".ts", ".tsx"].includes(extname(f)) && !f.endsWith(SELF)),
      ...walk(join(ROOT, "scripts")),
      join(ROOT, "index.html"),
    ];
    const off: string[] = [];
    for (const f of files) {
      if (EXEMPT.includes(rel(f))) continue;
      const text = readFileSync(f, "utf8");
      for (const p of PATTERNS) if (p.test(text)) off.push(`${rel(f)}  ${p}`);
    }
    expect(off, `move it to .env.local and read it with import.meta.env:\n${off.join("\n")}`).toEqual([]);
  });

  it("declares the page as Hebrew, right to left", () => {
    expect(readFileSync(join(ROOT, "index.html"), "utf8")).toMatch(/<html[^>]*lang="he"[^>]*dir="rtl"/);
  });
});
