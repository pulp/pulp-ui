import { beforeEach, describe, expect, it, vi } from 'vitest';
import { activate } from '../../lib/l10n/activate';
import { isLanguageCode } from '../../lib/l10n/is-language-code';
import { languageLoader } from './lang-loader';

vi.mock('../../lib/l10n/activate');
vi.mock('../../lib/l10n/is-language-code');
vi.mock('../../lib/l10n/detect-language', () => ({ language: 'en-US' }));

describe('Unit: languageLoader', { tags: ['unit'] }, () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('redirects to the default language login when lang is invalid', async () => {
    vi.mocked(isLanguageCode).mockReturnValueOnce(false);

    const thrown = await languageLoader({ params: { lang: 'xx' } }).catch(
      (err: unknown) => err,
    );

    expect(thrown).toBeInstanceOf(Response);
    expect((thrown as Response).headers.get('Location')).toStrictEqual(
      '/next/en-US/login',
    );
    expect(activate).not.toHaveBeenCalled();
  });

  it('activates the catalog and renders when lang is valid', async () => {
    vi.mocked(isLanguageCode).mockReturnValueOnce(true);
    vi.mocked(activate).mockResolvedValueOnce(undefined);

    const result = await languageLoader({ params: { lang: 'ko-KR' } });

    expect(activate).toHaveBeenCalledExactlyOnceWith('ko-KR');
    expect(result).toBeNull();
  });
});
