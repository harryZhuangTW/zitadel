export const supportedLanguages = [
  'de',
  'en',
  'es',
  'fr',
  'id',
  'it',
  'ja',
  'pl',
  'zh',
  'zh-Hant',
  'bg',
  'pt',
  'mk',
  'cs',
  'ru',
  'nl',
  'sv',
  'hu',
  'ko',
  'ro',
  'tr',
  'uk',
  'ar',
];
export const supportedLanguagesRegexp: RegExp =
  /^(?:de|en|es|fr|id|it|ja|pl|zh(?:-Hant)?|bg|pt|mk|cs|ru|nl|sv|hu|ko|ro|tr|uk|ar)$/;
export const fallbackLanguage: string = 'en';

export function resolveLanguage(tag: string | undefined, fallback = fallbackLanguage): string {
  const normalized = tag?.toLowerCase() ?? '';
  const parts = normalized.split('-');
  if (
    parts[0] === 'zh' &&
    !parts.includes('hans') &&
    (parts.includes('hant') || parts.some((part) => ['tw', 'hk', 'mo'].includes(part)))
  ) {
    return 'zh-Hant';
  }
  return supportedLanguages.includes(parts[0]) ? parts[0] : fallback;
}
