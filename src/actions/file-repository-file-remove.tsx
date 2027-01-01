import { msg, t } from '@lingui/core/macro';
import { Trans } from '@lingui/react/macro';
import {
  FileRepositoryAPI,
  type FileRepositoryType,
} from 'src/api/file-repository';
import { DeleteModal } from 'src/components/delete-modal';
import { handleHttpError } from 'src/utilities/fail-alerts';
import { parsePulpIDFromURL } from 'src/utilities/parse-pulp-id';
import { taskAlert } from 'src/utilities/task-alert';
import { waitForTaskUrl } from 'src/utilities/wait-for-task';
import { Action } from './action';

export const fileRepositoryFileRemoveAction = (
  repository: FileRepositoryType,
) =>
  Action({
    title: msg`Remove`,
    modal: ({ addAlert, query, setState, state }) =>
      state.removeFile ? (
        <DeleteModal
          cancelAction={() => setState({})}
          deleteAction={() => {
            setState({ ...state, removePending: true });
            removeFile(repository, state.removeFile, { addAlert, query }).then(
              () => setState({}),
            );
          }}
          isDisabled={state.removePending}
          isRemove
          spinner={state.removePending}
          title={t`Remove file?`}
        >
          <Trans>
            <b>{state.removeFile.relative_path}</b> will be left out of the next
            version of <b>{repository.name}</b>. Earlier versions are not
            changed.
          </Trans>
        </DeleteModal>
      ) : null,
    onClick: ({ pulp_href, relative_path }, { setState }) =>
      setState({ removeFile: { pulp_href, relative_path } }),
    visible: (_item, { hasPermission }) =>
      hasPermission('file.modify_filerepository'),
  });

function removeFile(
  { name, pulp_href: repositoryHref }: FileRepositoryType,
  { pulp_href, relative_path },
  { addAlert, query },
) {
  return FileRepositoryAPI.removeContent(parsePulpIDFromURL(repositoryHref), [
    pulp_href,
  ])
    .then(({ data }) => {
      addAlert(
        taskAlert(
          data.task,
          t`Removal of ${relative_path} from repository "${name}" started.`,
        ),
      );
      return waitForTaskUrl(data.task);
    })
    .then(() => query())
    .catch(
      handleHttpError(
        t`Failed to remove ${relative_path} from repository "${name}"`,
        () => null,
        addAlert,
      ),
    );
}
