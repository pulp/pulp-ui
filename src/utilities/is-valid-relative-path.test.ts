import { describe, expect, it } from 'vitest';
import { isValidRelativePath } from './is-valid-relative-path';

describe('Unit: isValidRelativePath', { tags: ['unit'] }, () => {
  it.each(['a.tar', 'app/v1.2/a.tar', '.hidden', 'a..b/c', 'a%+b.tar'])(
    'accepts %s',
    (path) => expect(isValidRelativePath(path)).toStrictEqual(true),
  );

  it.each(['', '/a', 'a/', 'a//b', './a', 'a/../b', 'my file', 'a?b', 'a#b'])(
    'rejects "%s"',
    (path) => expect(isValidRelativePath(path)).toStrictEqual(false),
  );
});
