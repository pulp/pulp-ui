import { type FileContentType } from 'src/api/file-content';
import { type FileDistributionType } from 'src/api/file-distribution';
import { type FileRepositoryType } from 'src/api/file-repository';

export interface FileRow extends FileContentType {
  // where to download the file from, if it is being served
  baseUrl?: string;
  // the repository with this file in its latest version, if any
  repositoryName?: string;
  // that latest version
  versionHref?: string;
}

// The distribution named after the repository, or else the oldest one
function findBaseUrl(
  { autopublish, name, pulp_href }: FileRepositoryType,
  distributions: FileDistributionType[],
) {
  // without autopublish, the latest version may not be the one being served
  if (!autopublish) {
    return undefined;
  }

  const candidates = distributions
    .filter(({ repository }) => repository === pulp_href)
    .sort((a, b) => a.pulp_created.localeCompare(b.pulp_created));

  return (candidates.find((d) => d.name === name) || candidates[0])?.base_url;
}

// One row for each repository with the file in its latest version, followed by
// the files that aren't in any latest version.
export function sortFiles({
  distributions,
  files,
  latest,
  sort = 'relative_path',
}: {
  distributions: FileDistributionType[];
  files: FileContentType[];
  latest: { hrefs: string[]; repository: FileRepositoryType }[];
  sort?: string;
}): FileRow[] {
  const descending = sort.startsWith('-');
  const key = sort.replace('-', '') as 'pulp_created' | 'relative_path';
  const compare = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

  const sorted = [...files].sort(
    (a, b) =>
      compare(a[key], b[key]) * (descending ? -1 : 1) ||
      // same path, newest first
      compare(b.pulp_created, a.pulp_created),
  );

  const repositories = new Map<string, Partial<FileRow>[]>();
  latest.forEach(({ hrefs, repository }) => {
    const baseUrl = findBaseUrl(repository, distributions);
    hrefs.forEach((href) =>
      repositories.set(href, [
        ...(repositories.get(href) || []),
        {
          baseUrl,
          repositoryName: repository.name,
          versionHref: repository.latest_version_href,
        },
      ]),
    );
  });

  return [
    ...sorted.flatMap((file) =>
      (repositories.get(file.pulp_href) || []).map((r) => ({ ...file, ...r })),
    ),
    ...sorted.filter(({ pulp_href }) => !repositories.has(pulp_href)),
  ];
}
