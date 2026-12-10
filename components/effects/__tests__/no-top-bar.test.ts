import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(__dirname, "../../..");

function files(dir: string, ext: RegExp): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return files(p, ext);
    return ext.test(name) ? [p] : [];
  });
}

// The dashed green route-progress strip got stuck across the top of the site.
describe("no green strip at the top of the page", () => {
  it("site layout does not render a route progress bar", () => {
    const layout = readFileSync(
      join(root, "app/[locale]/(site)/layout.tsx"),
      "utf-8",
    );
    expect(layout).not.toMatch(/RouteProgress/);
  });

  it("no stylesheet draws a dashed accent stripe", () => {
    const offenders = [
      ...files(join(root, "app"), /\.css$/),
      ...files(join(root, "components"), /\.css$/),
    ].filter((f) =>
      /repeating-linear-gradient\([^)]*var\(--accent\)/s.test(
        readFileSync(f, "utf-8"),
      ),
    );
    expect(offenders).toEqual([]);
  });
});
