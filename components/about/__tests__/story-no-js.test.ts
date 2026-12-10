import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(
  join(resolve(__dirname, ".."), "AboutStory.module.css"),
  "utf-8",
);

// The story words used to stay pale grey forever when JavaScript never ran.
describe("About story reads without JavaScript", () => {
  it("story words default to their final ink colour", () => {
    const rule = css.match(/\.storyWord\s*\{[^}]*\}/)?.[0] ?? "";
    expect(rule).toMatch(/color:\s*var\(--fg-dark\)/);
  });
});
