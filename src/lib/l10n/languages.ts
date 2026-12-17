// NOTE: keep in sync with `locales` in lingui.config.js
const availableLanguages = [
  'en-US',
  'es-ES',
  'fr-FR',
  'ko-KR',
  'nl-NL',
  'ja-JP',
  'zh-CN',
];
const languageNames = {
  'en-US': 'English (US)',
  'es-ES': 'Español',
  'fr-FR': 'Français',
  'ko-KR': '한국어',
  'nl-NL': 'Nederlands',
  'ja-JP': '日本語',
  'zh-CN': '中文 (简体)',
};

type LanguageCode = keyof typeof languageNames;

const catalogLocales = {
  'en-US': 'en',
  'es-ES': 'es',
  'fr-FR': 'fr',
  'ko-KR': 'ko',
  'nl-NL': 'nl',
  'ja-JP': 'ja',
  'zh-CN': 'zh',
} satisfies Record<LanguageCode, string>;

export { availableLanguages, languageNames, catalogLocales };
export type { LanguageCode };
