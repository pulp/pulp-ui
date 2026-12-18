import { i18n } from '@lingui/core';
import { catalogLocales, type LanguageCode } from './languages';

const activate = async (
  locale: LanguageCode,
  pseudoLocale = false,
): Promise<void> => {
  const catalogLocale = catalogLocales[locale];
  const { messages } = await import(`src/../locale/next/${catalogLocale}.js`);

  if (pseudoLocale) {
    Object.keys(messages).forEach((key) => {
      if (Array.isArray(messages[key])) {
        messages[key] = ['»', ...messages[key], '«'];
      } else {
        messages[key] = '»' + messages[key] + '«';
      }
    });
  }

  i18n.load(catalogLocale, messages);
  i18n.activate(catalogLocale);
  document.documentElement.lang = locale;
};

export { activate };
