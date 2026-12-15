import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  headers: vi.fn(),
  cookies: vi.fn(),
  getAllowedLanguages: vi.fn(),
  getHostedLoginTranslation: vi.fn(),
}));

vi.mock("next-intl/server", () => ({ getRequestConfig: (callback: unknown) => callback }));
vi.mock("next/headers", () => ({ headers: mocks.headers, cookies: mocks.cookies }));
vi.mock("@/lib/server/service-url", () => ({ getServiceConfig: () => ({ serviceConfig: {} }) }));
vi.mock("@/lib/server/zitadel", () => ({
  getAllowedLanguages: mocks.getAllowedLanguages,
  getHostedLoginTranslation: mocks.getHostedLoginTranslation,
}));

import requestConfig from "./request";

// getRequestConfig is replaced with its callback above so locale resolution can be exercised.
const getConfig = requestConfig as unknown as () => Promise<{
  locale: string;
  messages: { passkey: { verify: { title: string; description: string } } };
}>;

describe("login request locale", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.cookies.mockResolvedValue({ get: () => undefined });
    mocks.headers.mockResolvedValue(new Headers({ "accept-language": "zh-TW,zh;q=0.9" }));
    mocks.getAllowedLanguages.mockResolvedValue({ allowedLanguages: ["en", "zh", "zh-Hant"], defaultLanguage: "en" });
    mocks.getHostedLoginTranslation.mockResolvedValue({});
  });

  it("loads traditional Chinese for a Taiwanese browser", async () => {
    const result = await getConfig();
    expect(result.locale).toBe("zh-Hant");
    expect(result.messages.passkey.verify.description).toBe("您的裝置將要求使用指紋、臉部辨識或裝置解鎖密碼");
    expect(mocks.getHostedLoginTranslation).toHaveBeenCalledWith(expect.objectContaining({ locale: "zh-Hant" }));
  });

  it("honors the instance's allowed languages", async () => {
    mocks.getAllowedLanguages.mockResolvedValue({ allowedLanguages: ["en", "zh"], defaultLanguage: "en" });
    expect((await getConfig()).locale).toBe("en");
  });

  it("honors an explicit traditional Chinese language cookie", async () => {
    mocks.headers.mockResolvedValue(new Headers({ "accept-language": "en-US" }));
    mocks.cookies.mockResolvedValue({ get: () => ({ value: "zh-Hant" }) });
    expect((await getConfig()).locale).toBe("zh-Hant");
  });

  it("falls back to the instance default when a traditional Chinese cookie is disallowed", async () => {
    mocks.getAllowedLanguages.mockResolvedValue({ allowedLanguages: ["en", "zh"], defaultLanguage: "en" });
    mocks.cookies.mockResolvedValue({ get: () => ({ value: "zh-Hant" }) });
    const result = await getConfig();
    expect(result.locale).toBe("en");
    expect(mocks.getHostedLoginTranslation).toHaveBeenCalledWith(expect.objectContaining({ locale: "en" }));
  });

  it("loads traditional Chinese when it is the instance default", async () => {
    mocks.headers.mockResolvedValue(new Headers());
    mocks.getAllowedLanguages.mockResolvedValue({ allowedLanguages: ["en", "zh-Hant"], defaultLanguage: "zh-Hant" });
    const result = await getConfig();
    expect(result.locale).toBe("zh-Hant");
    expect(result.messages.passkey.verify.description).toBe("您的裝置將要求使用指紋、臉部辨識或裝置解鎖密碼");
  });

  it("merges traditional Chinese custom messages over its local messages", async () => {
    mocks.getHostedLoginTranslation.mockResolvedValue({ passkey: { verify: { title: "自訂標題" } } });
    const result = await getConfig();
    expect(result.messages.passkey.verify.title).toBe("自訂標題");
    expect(result.messages.passkey.verify.description).toBe("您的裝置將要求使用指紋、臉部辨識或裝置解鎖密碼");
  });
});
