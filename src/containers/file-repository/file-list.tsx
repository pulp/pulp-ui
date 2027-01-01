import { t } from '@lingui/core/macro';
import { Td, Tr } from '@patternfly/react-table';
import { useState } from 'react';
import { type ActionType } from 'src/actions/action';
import { FileContentAPI, type FileContentType } from 'src/api/file-content';
import {
  DateComponent,
  DetailList,
  ListItemActions,
  ShaLabel,
} from 'src/components';
import { FileLink } from 'src/components/file-link';

interface IProps {
  actionContext: {
    addAlert: (alert) => void;
    hasPermission: (name: string) => boolean;
    refresh?: () => void;
  };
  // where this version is already served from, if anywhere
  baseUrl?: string;
  listItemActions?: ActionType[];
  versionHref?: string;
}

// Files in one repository version
export const FileList = ({
  actionContext: { addAlert, hasPermission, refresh },
  baseUrl,
  listItemActions = [],
  versionHref,
}: IProps) => {
  const [modalState, setModalState] = useState({});

  const query = ({ params } = { params: null }) => {
    // without repository_version, Pulp would list every file on the server
    if (!versionHref) {
      return Promise.resolve({ data: { count: 0, results: [] } });
    }

    return FileContentAPI.list({ repository_version: versionHref, ...params });
  };

  const renderTableRow = (
    item: FileContentType,
    index: number,
    actionContext,
    listItemActions,
  ) => {
    const { pulp_created, pulp_href, relative_path, sha256 } = item;

    return (
      <Tr key={pulp_href}>
        <Td>
          <FileLink
            addAlert={addAlert}
            baseUrl={baseUrl}
            contentHref={pulp_href}
            relativePath={relative_path}
            versionHref={versionHref}
          />
        </Td>
        <Td>
          <ShaLabel digest={`sha256:${sha256}`} />
        </Td>
        <Td>
          <DateComponent date={pulp_created} />
        </Td>
        <ListItemActions
          kebabItems={listItemActions.map((action) =>
            action.dropdownItem(item, actionContext),
          )}
        />
      </Tr>
    );
  };

  return (
    <DetailList<FileContentType>
      actionContext={{
        addAlert,
        hasPermission,
        query: refresh,
        setState: setModalState,
        state: modalState,
      }}
      defaultPageSize={20}
      defaultSort={'relative_path'}
      errorTitle={t`Files could not be displayed.`}
      filterConfig={[{ id: 'relative_path__icontains', title: t`Path` }]}
      listItemActions={listItemActions}
      noDataDescription={t`Upload a file or sync this repository to add files to it.`}
      noDataTitle={t`No files in this version`}
      query={query}
      renderTableRow={renderTableRow}
      sortHeaders={[
        { title: t`Path`, type: 'alpha', id: 'relative_path' },
        { title: t`Checksum`, type: 'none', id: 'sha256' },
        { title: t`Created`, type: 'numeric', id: 'pulp_created' },
        { title: '', type: 'none', id: 'kebab' },
      ]}
      title={t`Files`}
    />
  );
};
