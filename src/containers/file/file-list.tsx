import { msg, t } from '@lingui/core/macro';
import { Td, Tr } from '@patternfly/react-table';
import { FileContentAPI, type FileContentType } from 'src/api/file-content';
import {
  DateComponent,
  LazyRepositories,
  ListPage,
  ShaLabel,
} from 'src/components';

const FileContentList = ListPage<FileContentType>({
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
  query: ({ params }) =>
    FileContentAPI.list({
      fields: 'pulp_href,pulp_created,relative_path,sha256',
      ...params,
    }),
  renderTableRow(item: FileContentType, index: number) {
    const { pulp_created, pulp_href, relative_path, sha256 } = item;

    return (
      <Tr key={index}>
        <Td>{relative_path}</Td>
        <Td>
          <ShaLabel digest={`sha256:${sha256}`} />
        </Td>
        <Td>
          <DateComponent date={pulp_created} />
        </Td>
        <Td>
          {/* replaced and removed files are still listed, so only name the
              repositories that currently have the file */}
          <LazyRepositories
            content_href={pulp_href}
            emptyText={t`Not in any latest version`}
            latestOnly
            plugin='file'
          />
        </Td>
      </Tr>
    );
  },
  sortHeaders: [
    { title: msg`Path`, type: 'alpha', id: 'relative_path' },
    { title: msg`Checksum`, type: 'none', id: 'sha256' },
    { title: msg`Created`, type: 'numeric', id: 'pulp_created' },
    { title: msg`Repository`, type: 'none', id: 'repository' },
  ],
  title: msg`Files`,
});

export default FileContentList;
