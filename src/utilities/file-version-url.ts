import { t } from '@lingui/core/macro';
import {
  FileDistributionAPI,
  type FileDistributionType,
} from '../api/file-distribution';
import { FilePublicationAPI } from '../api/file-publication';
import {
  FileRepositoryAPI,
  type FileRepositoryType,
} from '../api/file-repository';
import { GenericRepositoryVersionAPI } from '../api/generic-pulp';
import { fileUrl } from './file-url';
import { parsePulpIDFromURL } from './parse-pulp-id';
import { repositoryDistro } from './repository-distro';
import { waitForTaskUrl } from './wait-for-task';

// Marks the distributions created here, the value is the repository's id
export const FILE_VERSION_LABEL = 'file_version_of';

const waitOptions = { waitMs: 500 };

async function newestVersionWith(contentHref: string): Promise<string> {
  const { data } = await GenericRepositoryVersionAPI.list({
    content: contentHref,
    page_size: 1,
    sort: '-pulp_created',
  });

  if (!data.results.length) {
    throw t`This file is not in any repository version.`;
  }

  return data.results[0].pulp_href;
}

async function publicationOf(versionHref: string): Promise<string> {
  const find = () =>
    FilePublicationAPI.list({
      page_size: 1,
      repository_version: versionHref,
      sort: '-pulp_created',
    }).then(({ data }) => data.results[0]?.pulp_href);

  const existing = await find();
  if (existing) {
    return existing;
  }

  const { data } = await FilePublicationAPI.create({
    repository_version: versionHref,
  });
  await waitForTaskUrl(data.task, waitOptions);
  return find();
}

// Pulp only serves files through a distribution, and the repository's own one
// serves the latest version. So each older version gets a distribution of its
// own the first time a file is downloaded from it.
async function versionBaseUrl(
  repository: FileRepositoryType,
  versionHref: string,
): Promise<string> {
  const main = (await repositoryDistro(
    repository.name,
    repository.pulp_href,
    FileDistributionAPI,
  )) as FileDistributionType;

  if (
    repository.autopublish &&
    versionHref === repository.latest_version_href
  ) {
    return main.base_url;
  }

  const number = versionHref.split('/').at(-2);
  const base_path = `${main.base_path}-v${number}`;
  const wanted = {
    // older versions must not be easier to access than the latest one
    content_guard: main.content_guard ?? null,
    publication: await publicationOf(versionHref),
  };

  const find = () =>
    FileDistributionAPI.list({ base_path, page_size: 1 }).then(
      ({ data }) => data.results[0] as FileDistributionType,
    );

  const existing = await find();

  if (!existing) {
    const { data } = await FileDistributionAPI.create({
      ...wanted,
      base_path,
      hidden: true,
      name: base_path,
      pulp_labels: {
        [FILE_VERSION_LABEL]: parsePulpIDFromURL(repository.pulp_href),
      },
    });
    await waitForTaskUrl(data.task, waitOptions);
    return (await find()).base_url;
  }

  if (!existing.pulp_labels?.[FILE_VERSION_LABEL]) {
    throw t`The base path ${base_path} is already used by distribution "${existing.name}".`;
  }

  if (
    existing.publication !== wanted.publication ||
    (existing.content_guard ?? null) !== wanted.content_guard
  ) {
    const { data } = await FileDistributionAPI.patch(
      parsePulpIDFromURL(existing.pulp_href),
      {
        ...wanted,
        pulp_labels: {
          [FILE_VERSION_LABEL]: parsePulpIDFromURL(repository.pulp_href),
        },
      },
    );
    await waitForTaskUrl(data.task, waitOptions);
  }

  return existing.base_url;
}

// URL of a file as it is in the given version, or else in the newest version
// that has it
export async function fileVersionUrl({
  contentHref,
  relativePath,
  versionHref,
}: {
  contentHref: string;
  relativePath: string;
  versionHref?: string;
}): Promise<string> {
  const version = versionHref || (await newestVersionWith(contentHref));
  const repositoryId = version.match(/([^/]+)\/versions\//)[1];
  const { data: repository } = await FileRepositoryAPI.get(repositoryId);

  return fileUrl(await versionBaseUrl(repository, version), relativePath);
}
