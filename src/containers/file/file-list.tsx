import { msg, t } from '@lingui/core/macro';
import { Label } from '@patternfly/react-core';
import { Td, Tr } from '@patternfly/react-table';
import { Link } from 'react-router';
import { DateComponent, ListPage, ShaLabel } from 'src/components';
import { FileLink } from 'src/components/file-link';
import { Paths, formatPath } from 'src/paths';
import { type OlderVersion } from './older-versions';
import { queryFiles } from './query-files';
import { type FileRow } from './sort-files';

type FileListRow = FileRow & { older?: OlderVersion[] };

// Older files are only downloaded from the page of a version that has them, so
// that nobody takes one for the latest by mistake
const OlderVersions = ({ versions }: { versions?: OlderVersion[] }) =>
  versions?.length ? (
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

const FileContentList = ListPage<FileListRow>({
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
  renderTableRow(item: FileListRow, index: number, { addAlert }) {
    const {
      baseUrl,
      older,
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
            <OlderVersions versions={older} />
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
