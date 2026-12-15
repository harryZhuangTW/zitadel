package i18n

import (
	"regexp"
	"strings"
	"testing"

	"github.com/stretchr/testify/require"
	"golang.org/x/text/language"
)

func TestTraditionalChineseTranslations(t *testing.T) {
	MustLoadSupportedLanguagesFromDir()
	traditional := language.MustParse("zh-Hant")
	require.Contains(t, SupportedLanguages(), traditional)

	for _, tc := range []struct {
		namespace     Namespace
		key, expected string
	}{
		{LOGIN, "Login.Title", "歡迎回來！"},
		{NOTIFICATION, "PasswordReset.Subject", "重設密碼"},
		{ZITADEL, "Errors.PermissionDenied", "權限不足"},
		{ZITADEL, "Application.OIDC.V1.Code.RedirectUris.HttpOnlyForWeb", "授權類型為 Code 時，僅允許 Web 應用程式使用 HTTP 重新導向 URI。"},
		{ZITADEL, "EventTypes.user.human.refresh.token.renewed", "已更新 Refresh Token"},
		{ZITADEL, "EventTypes.org.policy.lockout.changed", "鎖定政策已變更"},
		{ZITADEL, "EventTypes.instance.policy.password.complexity.changed", "密碼複雜度政策已變更"},
	} {
		t.Run(string(tc.namespace)+"/"+tc.key, func(t *testing.T) {
			translator := newTranslator(tc.namespace, language.English, nil, "")
			require.Equal(t, tc.expected, translator.LocalizeWithoutArgs(tc.key, "zh-Hant"))
		})
	}
}

// Ensure all built-in messages and their Go template variables remain usable.
func TestTraditionalChineseMessageCoverage(t *testing.T) {
	variable := regexp.MustCompile(`{{\s*\.[A-Za-z0-9_]+\s*}}`)
	for _, ns := range []Namespace{LOGIN, NOTIFICATION, ZITADEL} {
		t.Run(string(ns), func(t *testing.T) {
			english := translationMessages[ns][language.English]
			translated := translationMessages[ns][language.TraditionalChinese]
			require.NotNil(t, english)
			require.NotNil(t, translated)
			byID := make(map[string]string, len(translated.Messages))
			for _, message := range translated.Messages {
				byID[message.ID] = message.Other
			}
			normalize := func(text string) []string {
				variables := variable.FindAllString(text, -1)
				for i, v := range variables {
					variables[i] = strings.ReplaceAll(v, " ", "")
				}
				return variables
			}
			for _, message := range english.Messages {
				text, ok := byID[message.ID]
				if !ok {
					t.Errorf("missing message %s", message.ID)
					continue
				}
				require.ElementsMatch(t, normalize(message.Other), normalize(text), "message %s", message.ID)
			}
		})
	}
}

func TestChineseLocaleMatching(t *testing.T) {
	MustLoadSupportedLanguagesFromDir()
	translator := newTranslator(LOGIN, language.English, []language.Tag{
		language.English,
		language.Chinese,
		language.TraditionalChinese,
	}, "")
	for _, tc := range []struct {
		locale, expected string
	}{
		{"zh-TW", "輸入您的登入資料。"},
		{"zh-Hant-TW", "輸入您的登入資料。"},
		{"zh-CN", "输入您的登录数据。"},
	} {
		t.Run(tc.locale, func(t *testing.T) {
			require.Equal(t, tc.expected, translator.LocalizeWithoutArgs("Login.Description", tc.locale))
		})
	}
}

func TestTraditionalChineseRespectsLanguageRestrictions(t *testing.T) {
	translator := newTranslator(LOGIN, language.English, []language.Tag{language.English, language.Chinese}, "")
	require.Equal(t, "输入您的登录数据。", translator.LocalizeWithoutArgs("Login.Description", "zh-TW"))
}

func TestTraditionalChineseNotificationRendering(t *testing.T) {
	translator := newTranslator(NOTIFICATION, language.English, nil, "")
	message := translator.Localize("VerifySMSOTP.Text", map[string]interface{}{
		"OTP": "123456", "Domain": "example.com", "Expiry": "5 分鐘",
	}, "zh-TW")
	require.Equal(t, "123456 是您在 example.com 的 OTP，請於 5 分鐘 內使用。\n\n@example.com #123456", message)
}
