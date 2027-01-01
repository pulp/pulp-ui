import { msg, t } from '@lingui/core/macro';
import { Label } from '@patternfly/react-core';
import { Td, Tr } from '@patternfly/react-table';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { DateComponent, ListPage, ShaLabel, Spinner } from 'src/components';
import { FileLink } from 'src/components/file-link';
import { Paths, formatPath } from 'src/paths';
import { handleHttpError } from 'src/utilities/fail-alerts';
import { type OlderVersion } from './older-versions';
import { queryFiles, queryOlderVersions } from './query-files';
import { type FileRow } from './sort-files';

// Older files are only downloaded from the page of a version that has them, so
// that nobody takes one for the latest by mistake
const OlderVersions = ({
  addAlert,
  contentHref,
}: {
  addAlert: (alert) => void;
  contentHref: string;
}) => {
  const [versions, setVersions] = useState<OlderVersion[]>(null);

  useEffect(() => {
    queryOlderVersions(contentHref)
      .then(setVersions)
      .catch(
        handleHttpError(
          t`Failed to find the versions with this file.`,
          () => setVersions([]),
          addAlert,
        ),
      );
  }, [contentHref]);

  if (!versions) {
    return <Spinner size='sm' />;
  }

  return versions.length ? (
    <>
      {versions.map(({ name, number }) => (
        <div key={name}>
          <Link
            to={formatPath(
              Paths.file.repository.detail,
              { name },
              { repositoryVersion: number, tab: 'repository-versions' },
            )}
          >
            {t`${name} (version ${number})`}
          </Link>
        </div>
      ))}
    </>
  ) : (
    <>{t`None`}</>
  );
};

const FileContentList = ListPage<FileRow>({
  defaultPageSize: 10,
  defaultSort: 'relative_path',
  displayName: 'FileContentList',
  errorTitle: msg`Files could not be displayed.`,
  filterConfig: (_) => [
    { id: 'relative_path__icontains', title: t`Path` },
    { id: 'sha256', title: t`SHA-256 checksum` },
  ],
  noDataDescription: msg`Files will appear once a file is uploaded to a repository or a repository is synced.`,
  noDataTitle: msg`No files yet`,
  query: queryFiles,
  renderTableRow(item: FileRow, index: number, { addAlert }) {
    const {
      baseUrl,
      pulp_created,
      pulp_href,
      relative_path,
      repositoryName,
      sha256,
      versionHref,
    } = item;

    return (
      <Tr key={`${pulp_href} ${repositoryName}`}>
        <Td>
          {repositoryName ? (
            <FileLink
              addAlert={addAlert}
              baseUrl={baseUrl}
              relativePath={relative_path}
              versionHref={versionHref}
            />
          ) : (
            relative_path
          )}
        </Td>
        <Td>
          {repositoryName ? (
            <Label color='green'>{t`Latest`}</Label>
          ) : (
            <Label>{t`Not latest`}</Label>
          )}
        </Td>
        <Td>
          {repositoryName ? (
            <Link
              to={formatPath(Paths.file.repository.detail, {
                name: repositoryName,
              })}
            >
              {repositoryName}
            </Link>
          ) : (
            <OlderVersions addAlert={addAlert} contentHref={pulp_href} />
          )}
        </Td>
        <Td>
          <ShaLabel digest={`sha256:${sha256}`} />
        </Td>
        <Td>
          <DateComponent date={pulp_created} />
        </Td>
      </Tr>
    );
  },
  sortHeaders: [
    { title: msg`Path`, type: 'alpha', id: 'relative_path' },
    { title: msg`Status`, type: 'none', id: 'status' },
    { title: msg`Repository`, type: 'none', id: 'repository' },
    { title: msg`Checksum`, type: 'none', id: 'sha256' },
    { title: msg`Created`, type: 'numeric', id: 'pulp_created' },
  ],
  title: msg`Files`,
});

export default FileContentList;
