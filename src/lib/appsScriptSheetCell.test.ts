import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * The lead form posts to a public Apps Script address. Every field it writes to
 * the leads sheet goes through sheetCell, so a value that starts with = + - @
 * stays text and is never run as a formula (29.11). Code.gs is not deployed by
 * CI, so this test is what keeps a later edit from dropping the guard unseen.
 */
const src = readFileSync(join(process.cwd(), "apps-script", "Code.gs"), "utf8");

function grab(name: string): string {
  const i = src.indexOf(`function ${name}(`);
  expect(i, `function ${name} in Code.gs`).toBeGreaterThan(-1);
  const m = /\r?\n}\r?\n/.exec(src.slice(i))!;
  return src.slice(i, i + m.index + m[0].length);
}

type Fn = (v: unknown) => unknown;
const { cell, sheetCell } = new Function(
  `${grab("cell")}${grab("sheetCell")}return { cell, sheetCell };`,
)() as { cell: Fn; sheetCell: Fn };

describe("leads sheet cells", () => {
  it("keep a value that starts with = + - @ as text", () => {
    expect(sheetCell('=IMAGE("x")')).toBe("'=IMAGE(\"x\")");
    expect(sheetCell("+972501234567")).toBe("'+972501234567");
    expect(sheetCell("-1")).toBe("'-1");
    expect(sheetCell("@x")).toBe("'@x");
    expect(sheetCell(["=x", "y"])).toBe("'=x · y");
  });

  it("leave every other value as it was", () => {
    expect(sheetCell("ארז")).toBe("ארז");
    expect(sheetCell("a=b")).toBe("a=b");
    expect(sheetCell(["a", "b"])).toBe("a · b");
    expect(sheetCell(null)).toBe("");
    expect(sheetCell(5)).toBe(5);
  });

  it("are what the sheet write uses, while the mail text stays plain", () => {
    expect(src).toContain("return sheetCell(row[key]);");
    expect(src).not.toContain("return cell(row[key]);");
    expect(cell("+972")).toBe("+972");
  });
});
