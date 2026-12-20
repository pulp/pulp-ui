import { describe, expect, it } from 'vitest';
import { createNamedError, isNamedError } from './named-error';

describe('Unit: namedError', { tags: ['unit'] }, () => {
  it('builds an Error with the given name and message', () => {
    const error = createNamedError('SomeError', 'Something happened');

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toStrictEqual('SomeError');
    expect(error.message).toStrictEqual('Something happened');
  });

  it('matches when the name is the same', () => {
    expect(
      isNamedError(createNamedError('SomeError', 'x'), 'SomeError'),
    ).toStrictEqual(true);
  });

  it('does not match a different name', () => {
    expect(
      isNamedError(createNamedError('SomeError', 'x'), 'OtherError'),
    ).toStrictEqual(false);
  });

  it('rejects a non-Error value', () => {
    expect(isNamedError({ name: 'SomeError' }, 'SomeError')).toStrictEqual(
      false,
    );
  });
});
