import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, extname, sep } from "node:path";
import { walk, stripComments } from "./copyScan";

/**
 * 3.12: no word on payment before a conversation (the rule of 22.11), on every
 * page of the site and in both languages. The English pages dropped "free" on
 * 3.12, and Erez asked for the Hebrew to match. Until then the call was
 * offered as «30 דקות, ללא עלות» in thirteen places, the form said «בלי
 * כרטיס אשראי», and llms.txt told AI
 * engines its cost.
 *
 * The scan looks for the words that describe the call as costing nothing. The
 * price and the money-back promise stay: they describe the program, and the
 * site is where a reader looks for them. Articles under content/ have their
 * own, wider check in doorPages.test.ts and doorPagesEn.test.ts.
 */
const ROOT = process.cwd().split(sep).join("/");
const SCAN = [join(ROOT, "src")];
const EXTRA_FILES = [join(ROOT, "public", "llms.txt"), join(ROOT, "index.html")];
const CODE_EXT = new Set([".ts", ".tsx"]);
const FREE_HE = /ללא עלות|בלי עלות|ללא תשלום|בלי תשלום|בחינם|חינם|כרטיס אשראי/;
const FREE_EN = /\bfree of charge\b|\bfor free\b|\bno cost\b|\bno charge\b|\bcomplimentary\b|minutes, free\b|\bcredit card\b/i;

describe("no word on payment for the call, anywhere on the site", () => {
  const files = [...SCAN.flatMap((d) => walk(d)), ...EXTRA_FILES]
    .map((f) => f.split(sep).join("/"))
    .filter((f) => !/\.test\.tsx?$/.test(f));

  it("scans a non-trivial number of files", () => {
    expect(files.length).toBeGreaterThan(40);
  });

  it("finds none", () => {
    const offenders: string[] = [];
    for (const file of files) {
      const ext = extname(file);
      let text: string;
      if (CODE_EXT.has(ext)) text = stripComments(readFileSync(file, "utf8"));
      else if (ext === ".txt") text = readFileSync(file, "utf8");
      else if (ext === ".html")
        text = readFileSync(file, "utf8").replace(/<!--[\s\S]*?-->/g, (c) => c.replace(/[^\n]/g, " "));
      else continue;
      text.split("\n").forEach((line, i) => {
        if (FREE_HE.test(line) || FREE_EN.test(line)) {
          offenders.push(`${file.replace(ROOT + "/", "")}:${i + 1}  ${line.trim().slice(0, 90)}`);
        }
      });
    }
    expect(offenders).toEqual([]);
  });
});
