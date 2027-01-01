import { type FileRepositoryType } from 'src/api/file-repository';

export interface OlderVersion {
  name: string;
  number: number;
}

// The newest of the given versions in each repository
export function olderVersions(
  versions: { number: number; repository: string }[],
  repositories: FileRepositoryType[],
): OlderVersion[] {
  return repositories.flatMap(({ name, pulp_href }) => {
    const numbers = versions
      .filter(({ repository }) => repository === pulp_href)
      .map(({ number }) => number);

    return numbers.length ? [{ name, number: Math.max(...numbers) }] : [];
  });
}
