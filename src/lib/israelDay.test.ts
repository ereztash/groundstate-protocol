import { describe, it, expect } from "vitest";
import { israelDay } from "./israelDay";

/** 31.12: structured-data dates carry Israel's offset for that day. */
describe("israelDay", () => {
  it("writes a winter day at +02:00", () => {
    expect(israelDay("2026-12-01")).toBe("2026-12-01T00:00:00+02:00");
  });

  it("writes a summer day at +03:00", () => {
    expect(israelDay("2026-05-24")).toBe("2026-05-24T00:00:00+03:00");
  });

  it("leaves anything that is not a plain day as it came", () => {
    expect(israelDay("2026-12-01T09:30:00+02:00")).toBe("2026-12-01T09:30:00+02:00");
    expect(israelDay("")).toBe("");
  });
});
