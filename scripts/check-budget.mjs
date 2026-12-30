#!/usr/bin/env node
/**
 * Transfer-size budget for the built bundle.
 *
 * The audit recorded a 150 kB gzip budget and a WebGL layer measured at 221,
 * and then noted the thing that actually matters: "אין מדד". A budget written
 * in a document is a number nobody is holding. This holds it.
 *
 * Two deliberate design choices:
 *
 * 1. The enforced ceiling is set from what the bundle weighs today, not from
 *    the target. A gate that fails on the day it lands gets switched off within
 *    a week, and then there is no gate at all. This is a ratchet: it stops the
 *    number growing, and `target` records where it should end up so the gap
 *    stays visible rather than being quietly absorbed into the limit.
 *
 * 2. Initial payload and lazy chunks are budgeted separately, because they are
 *    not the same cost. A gated, lazily-imported chunk is not on a first
 *    paint's critical path, so summing it into one total would report a weight
 *    no visitor actually pays and would bury the number that does matter.
 *
 * The lazy ceiling was 222 kB when this landed, sized around a WebGL layer that
 * three.js made 216 kB gzip. Rewriting that layer against the WebGL context
 * directly took it to 3 kB, so the ceiling came down with it. A budget left at
 * the old number after the thing it was sized for went away is not a lenient
 * budget, it is an inactive one.
 *
 * Measured in gzip because that is what crosses the wire. GitHub Pages serves
 * gzip; brotli would be smaller still, so this is the conservative reading.
 */

import { gzipSync } from "node:zlib";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, basename, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const KB = 1024;

/**
 * Ceilings in kB gzip. `limit` fails the build. `target` is where the number
 * should be and is reported, never enforced.
 */
export const BUDGETS = {
  /**
   * Everything dist/index.html references: the cost of a first landing view.
   * Ratcheted down from 152 on 2026-09-29, when the landing rebuild took the
   * payload from 148.1 to 106.9 kB. The gain is only kept if the gate holds it.
   * Raised from 116 to 116.5 on 2026-11-30, on purpose: the booking calendar
   * became a facade (BookSection), so its button and the code that opens it
   * ship in the first view, about 0.3 kB, after the icon and the loading box
   * were trimmed. In return Calendly's iframe, hundreds of kB from a third
   * party and its English cookie banner, loads only for a visitor who asks
   * for it, where before it loaded for everyone who scrolled near the block.
   * Raised from 116.5 to 116.8 on 2026-12-02, on purpose: the English method
   * articles. Main stood at 116.5 exactly, and the shell now carries the two
   * English routes, the hreflang hook for any page in both languages, and the
   * header link to the same article in the other language, about 0.2 kB. The
   * articles themselves stay in lazy chunks.
   */
  initial: { limit: 116.8, target: 108 },
  /** Any single lazy chunk. The largest is the diagnostic form at ~29 kB. */
  lazyChunk: { limit: 46, target: 42 },
  /**
   * The /protocol page chunk, on its own ceiling since 2026-09-29. framer-motion
   * (~40 kB) used to sit in a chunk of its own because two lazy modules shared
   * it: the landing page's stage quiz and this page. The quiz was removed, so
   * Rollup folded the library into this chunk: 8.9 + 40.4 kB became 51.9 kB,
   * the same download for a /protocol visit plus ~2.6 kB of price list and
   * evidence sections moved here from the landing page. Splitting it back with
   * manualChunks pulled the library into the landing page's initial payload
   * (vite.config.ts records an earlier breakage from manual chunking), so the
   * honest fix is a ceiling that names the page. The way under it is taking
   * framer-motion out of CoherenceField (StageFieldTrace went on 2026-12-30).
   */
  protocolChunk: { limit: 56, target: 46 },
  /** The stylesheet, which is render-blocking and so is called out on its own. */
  css: { limit: 15, target: 13 },
};

/** kB, to one decimal, from a byte count. */
export function kb(bytes) {
  return Math.round((bytes / KB) * 10) / 10;
}

/**
 * Pure evaluation, split from the filesystem so it can be tested without a
 * build. Returns every row plus the ones over budget; the caller decides what
 * to do about them.
 *
 * `budgets` is annotated as a lookup rather than left to inference. Inferred
 * from the default it would be exactly the three keys of BUDGETS, and a caller
 * passing the one budget its rows actually reference would be rejected for
 * omitting the other two. The lookup is by name and throws on a miss, so any
 * map that covers the rows is valid.
 *
 * @param {{ name: string, bytes: number, budget: string }[]} measured
 * @param {Record<string, { limit: number, target: number }>} [budgets]
 */
export function evaluate(measured, budgets = BUDGETS) {
  const rows = measured.map((m) => {
    const budget = budgets[m.budget];
    if (!budget) throw new Error(`no budget named "${m.budget}"`);
    return {
      ...m,
      kb: kb(m.bytes),
      limit: budget.limit,
      target: budget.target,
      over: kb(m.bytes) > budget.limit,
      aboveTarget: kb(m.bytes) > budget.target,
    };
  });
  return { rows, breaches: rows.filter((r) => r.over) };
}

/**
 * Asset paths dist/index.html pulls in directly, normalised to dist-relative.
 *
 * Absolute URLs are dropped rather than normalised: a cross-origin asset is not
 * ours to weigh, and an absolute loopback URL is the prerender bug this file was
 * written alongside. Either way it must not silently join the initial payload,
 * and it must not inflate the file count in the report while contributing no
 * bytes, which is how the label read "4 files" for a two-file payload.
 *
 * The landing page's stylesheet is inlined by prerender.mjs as
 * <style data-href="./assets/index-*.css">. The data-href is matched on
 * purpose: the bytes still reach every first visit, inside the HTML, so they
 * stay under the css and initial ceilings.
 */
export function initialAssets(html) {
  return [
    ...new Set(
      [...html.matchAll(/(?:src|href|data-href)="([^"]*assets\/[^"]+\.(?:js|css))"/g)]
        .map((m) => m[1])
        .filter((u) => !/^(https?:)?\/\//.test(u))
        .map((u) => u.replace(/^\.?\//, ""))
    ),
  ];
}

function main() {
  const dist = join(process.cwd(), "dist");
  const indexHtml = join(dist, "index.html");

  if (!existsSync(indexHtml)) {
    console.error("check-budget: dist/index.html not found. Run the build first.");
    process.exit(2);
  }

  const referenced = initialAssets(readFileSync(indexHtml, "utf8"));
  if (referenced.length === 0) {
    // A silent zero here would pass the budget for the wrong reason, which is
    // the failure mode a size gate is least able to notice about itself.
    console.error("check-budget: no assets referenced from dist/index.html.");
    process.exit(2);
  }

  const gz = (p) => gzipSync(readFileSync(p)).length;
  const measured = [];

  let initialBytes = 0;
  for (const rel of referenced) {
    const file = join(dist, rel);
    if (!existsSync(file)) continue;
    const bytes = gz(file);
    initialBytes += bytes;
    if (rel.endsWith(".css")) {
      measured.push({ name: basename(rel), bytes, budget: "css" });
    }
  }
  measured.unshift({
    name: `initial payload (${referenced.length} files)`,
    bytes: initialBytes,
    budget: "initial",
  });

  const assetsDir = join(dist, "assets");
  for (const entry of readdirSync(assetsDir)) {
    if (!entry.endsWith(".js")) continue;
    const rel = `assets/${entry}`;
    if (referenced.includes(rel)) continue;
    const budget = entry.startsWith("Methodology-") ? "protocolChunk" : "lazyChunk";
    measured.push({ name: entry, bytes: gz(join(assetsDir, entry)), budget });
  }

  const { rows, breaches } = evaluate(measured);

  const width = Math.max(...rows.map((r) => r.name.length));
  console.log("\ntransfer size, gzip (kB)\n");
  for (const r of rows.sort((a, b) => b.kb - a.kb)) {
    const flag = r.over ? "OVER" : r.aboveTarget ? "  ^ " : "  ok";
    const toward = r.aboveTarget && !r.over ? `  target ${r.target}` : "";
    console.log(
      `${flag}  ${r.name.padEnd(width)}  ${String(r.kb).padStart(7)}  / ${r.limit}${toward}`
    );
  }

  if (breaches.length > 0) {
    console.error("\nover budget:\n");
    for (const b of breaches) {
      console.error(
        `  ${b.name}: ${b.kb} kB gzip, ceiling ${b.limit} kB (target ${b.target} kB)`
      );
    }
    console.error(
      "\nThe ceiling is a ratchet set from what the bundle already weighed, so\n" +
        "crossing it means this change added weight. Either bring it back under,\n" +
        "or raise the ceiling deliberately in scripts/check-budget.mjs and say why\n" +
        "in the commit. Do not raise it as a reflex to get the build green.\n"
    );
    process.exit(1);
  }

  const drifting = rows.filter((r) => r.aboveTarget);
  console.log(
    `\nwithin budget. ${drifting.length} of ${rows.length} above target.\n`
  );
}

// Compared as paths, not URL strings. `file://${argv[1]}` never equals
// import.meta.url on Windows ("file:///C:/..." against "file://C:\..."), so
// the gate skipped main() and exited 0 there: a size check that silently
// passed on the operator's own machine.
if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) main();
