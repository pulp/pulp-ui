import { type LanguageCode, availableLanguages } from './languages';

const detectLanguage = (): LanguageCode => {
  const lang = navigator.languages.find((lang): lang is LanguageCode =>
    availableLanguages.includes(lang),
  );

  return lang ?? 'en-US';
};

const language = detectLanguage();

export { detectLanguage, language };
