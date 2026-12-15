import { describe, expect, it } from "vitest";
import defaultTranslations from "../../../../internal/query/v2-default.json";
import english from "../../locales/en.json";
import traditionalChinese from "../../locales/zh-Hant.json";

function messages(value: unknown, prefix = ""): Record<string, string> {
  if (typeof value === "string") return { [prefix]: value };
  if (value === null || typeof value !== "object") return {};
  return Object.fromEntries(
    Object.entries(value).flatMap(([key, child]) => Object.entries(messages(child, prefix ? `${prefix}.${key}` : key))),
  );
}

describe("Traditional Chinese translations", () => {
  it("matches the backend's built-in default translations", () => {
    expect(defaultTranslations["zh-Hant"]).toEqual(traditionalChinese);
  });

  it("contains every English message with the same interpolation variables", () => {
    const source = messages(english);
    const translated = messages(traditionalChinese);
    expect(Object.keys(translated).sort()).toEqual(Object.keys(source).sort());
    for (const [key, value] of Object.entries(source)) {
      expect((translated[key].match(/\{[^{}]+\}/g) ?? []).sort(), key).toEqual((value.match(/\{[^{}]+\}/g) ?? []).sort());
    }
  });
});
