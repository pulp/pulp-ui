import { FileContentAPI, type FileContentType } from 'src/api/file-content';
import {
  FileDistributionAPI,
  type FileDistributionType,
} from 'src/api/file-distribution';
import {
  FileRepositoryAPI,
  type FileRepositoryType,
} from 'src/api/file-repository';
import { GenericRepositoryVersionAPI } from 'src/api/generic-pulp';
import { type OlderVersion, olderVersions } from './older-versions';
import { type FileRow, sortFiles } from './sort-files';

const PAGE_SIZE = 1000;

async function listAll<T>(api, params = {}): Promise<T[]> {
  const results: T[] = [];

  for (let page = 1; ; page++) {
    const { data } = await api.list({ ...params, page, page_size: PAGE_SIZE });
    results.push(...data.results);

    if (!data.next) {
      return results;
    }
  }
}

async function loadFiles(filters) {
  const [files, repositories, distributions] = await Promise.all([
    listAll<FileContentType>(FileContentAPI, {
      fields: 'pulp_href,pulp_created,relative_path,sha256',
      sort: 'pulp_created',
      ...filters,
    }),
    listAll<FileRepositoryType>(FileRepositoryAPI),
    listAll<FileDistributionType>(FileDistributionAPI),
  ]);

  const latest = await Promise.all(
    repositories
      .filter(({ latest_version_href }) => latest_version_href)
      .map(async (repository) => ({
        hrefs: (
          await listAll<{ pulp_href: string }>(FileContentAPI, {
            fields: 'pulp_href',
            repository_version: repository.latest_version_href,
            sort: 'pulp_created',
            ...filters,
          })
        ).map(({ pulp_href }) => pulp_href),
        repository,
      })),
  );

  return { distributions, files, latest, repositories };
}

const MAX_AGE = 60 * 1000;
let loaded: {
  at: number;
  data: Awaited<ReturnType<typeof loadFiles>>;
  key: string;
} = null;

// Pulp can neither sort nor filter content by whether it is in a latest
// version, so load the whole list and paginate it here. The first page always
// loads a fresh list, the following ones reuse it.
export async function queryFiles({
  params: { page = 1, page_size = 10, sort, ...filters },
}: {
  params?: { page?: number; page_size?: number; sort?: string };
}): Promise<{
  data: { count: number; results: (FileRow & { older?: OlderVersion[] })[] };
}> {
  const key = JSON.stringify(filters);
  let data = loaded?.data;

  if (page === 1 || loaded?.key !== key || Date.now() - loaded.at > MAX_AGE) {
    data = await loadFiles(filters);
    loaded = { at: Date.now(), data, key };
  }

  const rows = sortFiles({ ...data, sort });

  // only files that aren't in any latest version need their versions looked up
  const results = await Promise.all(
    rows.slice((page - 1) * page_size, page * page_size).map(async (row) =>
      row.repositoryName
        ? row
        : {
            ...row,
            older: olderVersions(
              await listAll(GenericRepositoryVersionAPI, {
                content: row.pulp_href,
                fields: 'pulp_href,number,repository',
                sort: '-pulp_created',
              }),
              data.repositories,
            ),
          },
    ),
  );

  return {
    data: {
      count: rows.length,
      results,
    },
  };
}
