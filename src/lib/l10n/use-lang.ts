import { useLocation, useNavigate, useParams } from 'react-router';
import { isLanguageCode } from './is-language-code';
import type { LanguageCode } from './languages';

interface LanguageHook {
  lang: LanguageCode;
  setLang: (lang: LanguageCode) => void;
}

const useLang = (): LanguageHook => {
  const { lang: rawLang } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const lang = isLanguageCode(rawLang) ? rawLang : 'en-US';

  const setLang = (value: LanguageCode): void => {
    navigate(location.pathname.replace(/^\/next\/[^/]+/, `/next/${value}`), {
      replace: true,
    });
  };

  return { lang, setLang };
};

export { useLang };
