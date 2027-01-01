import { describe, expect, it } from 'vitest';
import { sortFiles } from './sort-files';

const file = (pulp_href: string, relative_path: string, day: number) => ({
  pulp_created: `2027-01-0${day}T00:00:00Z`,
  pulp_href,
  relative_path,
  sha256: '',
});

describe('Unit: sortFiles', { tags: ['unit'] }, () => {
  const files = [
    file('a1', 'a.conf', 1),
    file('a3', 'a.conf', 3),
    file('a2', 'a.conf', 2),
    file('b1', 'b.tar', 1),
  ];
  const repo = (name: string, autopublish = true) => ({
    autopublish,
    name,
    pulp_href: `/${name}/`,
  });
  const distribution = (name: string, repository: string, day: number) => ({
    base_path: name,
    base_url: `http://pulp/${name}/`,
    name,
    pulp_created: `2027-01-0${day}T00:00:00Z`,
    repository: `/${repository}/`,
  });
  const latest = [
    { hrefs: ['a3', 'b1'], repository: repo('one') },
    { hrefs: ['b1'], repository: repo('two', false) },
  ];
  const distributions = [
    distribution('other', 'one', 1),
    distribution('one', 'one', 2),
    distribution('two', 'two', 1),
  ];
  const summary = (sort?: string) =>
    sortFiles({ distributions, files, latest, sort }).map(
      ({ pulp_href, repositoryName }) => `${pulp_href} ${repositoryName}`,
    );

  it('lists latest files first, once per repository', () =>
    expect(summary()).toStrictEqual([
      'a3 one',
      'b1 one',
      'b1 two',
      'a2 undefined',
      'a1 undefined',
    ]));

  it('keeps latest files first in any order', () =>
    expect(summary('-pulp_created')).toStrictEqual([
      'a3 one',
      'b1 one',
      'b1 two',
      'a2 undefined',
      'a1 undefined',
    ]));

  it('links files only to where their latest version is served', () =>
    expect(
      sortFiles({ distributions, files, latest }).map((row) => row.baseUrl),
    ).toStrictEqual([
      'http://pulp/one/',
      'http://pulp/one/',
      undefined,
      undefined,
      undefined,
    ]));
});
