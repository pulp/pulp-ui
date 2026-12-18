import { redirect } from 'react-router';
import { activate } from '../../lib/l10n/activate';
import { isLanguageCode } from '../../lib/l10n/is-language-code';
import { language } from '../../lib/l10n/detect-language';

async function languageLoader({ params }: { params: { lang?: string } }) {
  if (!isLanguageCode(params.lang)) {
    throw redirect(`/next/${language}/login`);
  }

  await activate(params.lang);
  return null;
}

export { languageLoader };
