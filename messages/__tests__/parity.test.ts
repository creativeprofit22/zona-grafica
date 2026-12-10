import { describe, expect, it } from "vitest";
import en from "../en.json";
import es from "../es.json";

function keys(obj: object, prefix = ""): string[] {
  return Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === "object" ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`],
  );
}

describe("messages", () => {
  it("en and es define the same keys", () => {
    expect(keys(en).sort()).toEqual(keys(es).sort());
  });

  it("translates the services copy that used to be hard-coded in Spanish", () => {
    expect(en.services.processTitle).toBe("How we work");
    expect(es.services.processTitle).toBe("Así trabajamos");
  });
});
