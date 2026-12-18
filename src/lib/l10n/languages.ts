// NOTE: keep in sync with `locales` in lingui.next.config.ts
const availableLanguages = ['en-US', 'es-ES'];
const languageNames = {
  'en-US': 'English (US)',
  'es-ES': 'Español',
};

type LanguageCode = keyof typeof languageNames;

const catalogLocales = {
  'en-US': 'en',
  'es-ES': 'es',
} satisfies Record<LanguageCode, string>;

export { availableLanguages, languageNames, catalogLocales };
export type { LanguageCode };
