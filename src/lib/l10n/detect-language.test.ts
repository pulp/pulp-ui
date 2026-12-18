import { afterEach, describe, expect, it, vi } from 'vitest';
import { detectLanguage } from './detect-language';

describe('Unit: detectLanguage', { tags: ['unit'] }, () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns the first supported language from navigator.languages', () => {
    vi.stubGlobal('navigator', { languages: ['xx', 'es-ES', 'en-US'] });

    expect(detectLanguage()).toStrictEqual('es-ES');
  });

  it('falls back to en-US when nothing in navigator.languages is supported', () => {
    vi.stubGlobal('navigator', { languages: ['xx', 'yy'] });

    expect(detectLanguage()).toStrictEqual('en-US');
  });
});
