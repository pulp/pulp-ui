import { describe, expect, it } from 'vitest';
import { isApiError } from './is-api-error';

describe('Unit: isApiError', { tags: ['unit'] }, () => {
  it('returns true for an Error with a numeric status', () => {
    expect(
      isApiError(Object.assign(new Error('failed'), { status: 401 })),
    ).toStrictEqual(true);
  });

  it('returns false for a plain Error with no status', () => {
    expect(isApiError(new Error('failed'))).toStrictEqual(false);
  });

  it('returns false for an Error with a non-numeric status', () => {
    expect(
      isApiError(Object.assign(new Error('failed'), { status: '401' })),
    ).toStrictEqual(false);
  });

  it('returns false for an non-Error value', () => {
    expect(isApiError({ status: 401 })).toStrictEqual(false);
    expect(isApiError(null)).toStrictEqual(false);
  });
});
