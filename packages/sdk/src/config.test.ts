import { beforeEach, describe, expect, it } from 'vitest';
import { getApiBasePath, setApiBasePath } from './config';

describe('Unit: config', { tags: ['unit'] }, () => {
  beforeEach(() => {
    setApiBasePath('/pulp/api/v3');
  });

  it('returns the pat most recently set', () => {
    setApiBasePath('/custom-mount/api/v3');

    expect(getApiBasePath()).toStrictEqual('/custom-mount/api/v3');
  });

  it('strips a single trailing slash from the set path', () => {
    setApiBasePath('/custom-mount/api/v3/');

    expect(getApiBasePath()).toStrictEqual('/custom-mount/api/v3');
  });

  it('reflects only the most recent call when set multiple times', () => {
    setApiBasePath('/first/api/v3');
    setApiBasePath('/second/api/v3');

    expect(getApiBasePath()).toStrictEqual('/second/api/v3');
  });
});
