import { describe, expect, it } from "vitest";
import { resolveLocale } from "./i18n";

describe("resolveLocale", () => {
  it.each([
    ["zh-TW", "zh-Hant"],
    ["zh-Hant-TW", "zh-Hant"],
    ["zh-HK", "zh-Hant"],
    ["zh-MO", "zh-Hant"],
    ["ZH-hant", "zh-Hant"],
    ["zh-Hans-TW", "zh"],
    ["zh-CN", "zh"],
    ["de-CH", "de"],
    ["unknown", null],
  ])("resolves %s to %s", (requested, expected) => {
    expect(resolveLocale(requested)).toBe(expected);
  });
});
