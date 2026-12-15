export interface Lang {
  name: string;
  code: string;
}

export const LANGS: Lang[] = [
  {
    name: "English",
    code: "en",
  },
  {
    name: "Deutsch",
    code: "de",
  },
  {
    name: "Italiano",
    code: "it",
  },
  {
    name: "Español",
    code: "es",
  },
  {
    name: "Français",
    code: "fr",
  },
  {
    name: "Nederlands",
    code: "nl",
  },
  {
    name: "Polski",
    code: "pl",
  },
  {
    name: "Português",
    code: "pt",
  },
  {
    name: "简体中文",
    code: "zh",
  },
  {
    name: "繁體中文",
    code: "zh-Hant",
  },
  {
    name: "Русский",
    code: "ru",
  },
  {
    name: "Magyar",
    code: "hu",
  },
  {
    name: "Türkçe",
    code: "tr",
  },
  {
    name: "日本語",
    code: "ja",
  },
  {
    name: "Українська",
    code: "uk",
  },
  {
    name: "العربية",
    code: "ar",
  },
];

export const LANGUAGE_COOKIE_NAME = "NEXT_LOCALE";
export const LANGUAGE_HEADER_NAME = "accept-language";

export function shouldUILocalesOverrideCookie(): boolean {
  return process.env.ZITADEL_UI_LOCALES_OVERRIDE_COOKIE === "true";
}

export function getLanguage(code: string): Lang {
  const lang = LANGS.find((l) => l.code === code);
  if (lang) {
    return lang;
  }

  return {
    code,
    name: new Intl.DisplayNames([code], { type: "language" }).of(code) || code,
  };
}

/** Match a requested language tag to a supported locale while preserving Chinese script. */
export function resolveLocale(tag: string): string | null {
  const normalized = tag.trim().toLowerCase();
  const exact = LANGS.find((lang) => lang.code.toLowerCase() === normalized);
  if (exact) return exact.code;

  const parts = normalized.split("-");
  if (parts[0] === "zh") {
    if (parts.includes("hans")) return "zh";
    if (parts.includes("hant") || parts.some((part) => ["tw", "hk", "mo"].includes(part))) return "zh-Hant";
  }
  return LANGS.find((lang) => lang.code.toLowerCase() === parts[0])?.code ?? null;
}
