import { i18n } from '@lingui/core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { activate } from './activate';

vi.mock('src/../locale/next/en.js', () => ({
  messages: { greeting: 'Hello', items: ['one', 'two'] },
}));

describe('Unit: activate', { tags: ['unit'] }, () => {
  beforeEach(() => {
    vi.spyOn(i18n, 'load');
    vi.spyOn(i18n, 'activate');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('loads and activates the catalog under its catalog-locale key', async () => {
    await activate('en-US');

    expect(i18n.load).toHaveBeenCalledExactlyOnceWith('en', {
      greeting: 'Hello',
      items: ['one', 'two'],
    });
    expect(i18n.activate).toHaveBeenCalledExactlyOnceWith('en');
  });

  it('wraps every messgae in guillemets when pseudoLocale is true', async () => {
    await activate('en-US', true);

    expect(i18n.load).toHaveBeenCalledExactlyOnceWith('en', {
      greeting: '»Hello«',
      items: ['»', 'one', 'two', '«'],
    });
  });

  it('sets document.documentElement.lang to the full BCP 47 locale', async () => {
    await activate('es-ES');

    expect(document.documentElement.lang).toStrictEqual('es-ES');
  });
});
