import { describe, expect, it } from 'vitest';
import { olderVersions } from './older-versions';

describe('Unit: olderVersions', { tags: ['unit'] }, () => {
  const repositories = ['one', 'two', 'three'].map((name) => ({
    name,
    pulp_href: `/${name}/`,
  }));

  it('returns the newest version in each repository', () =>
    expect(
      olderVersions(
        [
          { number: 2, repository: '/one/' },
          { number: 10, repository: '/one/' },
          { number: 1, repository: '/three/' },
        ],
        repositories,
      ),
    ).toStrictEqual([
      { name: 'one', number: 10 },
      { name: 'three', number: 1 },
    ]));

  it('returns nothing without versions', () =>
    expect(olderVersions([], repositories)).toStrictEqual([]));
});
