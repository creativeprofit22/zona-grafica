import { describe, expect, it } from "vitest";
import { decide, isUiPath, sweepPassed } from "../ui-gate";

const good = {
  schema: "page-sweep/v1",
  failures: [],
  gate: { status: "passed" },
};

describe("isUiPath", () => {
  it("flags UI and UX files", () => {
    expect(isUiPath("components/home/HeroSection.tsx")).toBe(true);
    expect(isUiPath("app/globals.css")).toBe(true);
    expect(isUiPath("app/[locale]/(site)/layout.tsx")).toBe(true);
    expect(isUiPath("messages/es.json")).toBe(true);
    expect(isUiPath("data/home.ts")).toBe(true);
  });
  it("ignores tests, API routes and non-UI code", () => {
    expect(isUiPath("components/effects/__tests__/x.test.tsx")).toBe(false);
    expect(isUiPath("app/api/contact/route.ts")).toBe(false);
    expect(isUiPath("lib/auth.ts")).toBe(false);
  });
});

describe("sweepPassed", () => {
  it("needs a clean gate", () => {
    expect(sweepPassed(good)).toBe(true);
    expect(sweepPassed({ ...good, failures: ["x"] })).toBe(false);
    expect(sweepPassed({ ...good, gate: { status: "failed" } })).toBe(false);
    expect(sweepPassed({ ...good, schema: "other" })).toBe(false);
    expect(sweepPassed(null)).toBe(false);
  });
});

describe("decide", () => {
  const ui = { path: "components/a.tsx", mtimeMs: 100 };
  it("passes when no UI file changed", () => {
    expect(
      decide({ changed: [{ path: "lib/db.ts", mtimeMs: 1 }], sweeps: [] }).ok,
    ).toBe(true);
  });
  it("blocks UI changes without a sweep", () => {
    expect(decide({ changed: [ui], sweeps: [] }).ok).toBe(false);
  });
  it("blocks when the sweep is older than the change", () => {
    expect(
      decide({
        changed: [ui],
        sweeps: [{ file: "s", mtimeMs: 50, summary: good }],
      }).ok,
    ).toBe(false);
  });
  it("blocks when the newest sweep failed", () => {
    const failed = { ...good, gate: { status: "failed" } };
    expect(
      decide({
        changed: [ui],
        sweeps: [{ file: "s", mtimeMs: 200, summary: failed }],
      }).ok,
    ).toBe(false);
  });
  it("passes with a newer passing sweep", () => {
    expect(
      decide({
        changed: [ui],
        sweeps: [{ file: "s", mtimeMs: 200, summary: good }],
      }).ok,
    ).toBe(true);
  });
});
