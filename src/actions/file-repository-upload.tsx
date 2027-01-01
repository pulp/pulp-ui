import { msg, t } from '@lingui/core/macro';
import { FileContentAPI } from 'src/api/file-content';
import { UploadAPI } from 'src/api/upload';
import { FileUploadModal } from 'src/components/file-upload-modal';
import { handleHttpError } from 'src/utilities/fail-alerts';
import { parsePulpIDFromURL } from 'src/utilities/parse-pulp-id';
import { taskAlert } from 'src/utilities/task-alert';
import { waitForTaskUrl } from 'src/utilities/wait-for-task';
import { Action } from './action';

// Pulp assembles the chunks in a task, which takes a while for large files,
// so check every 2 seconds for up to 30 minutes
const taskOptions = { waitMs: 2000, multiplier: 1, bailAfter: 900 };

export const fileRepositoryUploadAction = Action({
  title: msg`Upload file`,
  buttonVariant: 'primary',
  modal: ({ addAlert, query, setState, state }) =>
    state.uploadModalOpen ? (
      <FileUploadModal
        closeAction={() => setState({ uploadModalOpen: null })}
        repository={state.uploadModalOpen}
        submitAction={(upload, relativePath) =>
          addFile(state.uploadModalOpen, upload, relativePath, {
            addAlert,
            query,
          })
        }
      />
    ) : null,
  onClick: (item, { setState }) => setState({ uploadModalOpen: item }),
  visible: (_item, { hasPermission }) =>
    hasPermission('file.modify_filerepository'),
});

// best effort, frees the space taken up by the chunks
const discardUpload = (upload: string) =>
  UploadAPI.delete(parsePulpIDFromURL(upload)).catch(() => null);

// resolves once the task is queued, the page catches up when it finishes
function addFile(
  { name, pulp_href },
  upload: string,
  relative_path: string,
  { addAlert, query },
) {
  return FileContentAPI.create({
    relative_path,
    repository: pulp_href,
    upload,
  })
    .catch(async (e) => {
      // rejected, so nothing is going to use the upload anymore
      await discardUpload(upload);
      throw e;
    })
    .then(({ data }) => {
      addAlert({
        id: data.task,
        ...taskAlert(
          data.task,
          t`Adding ${relative_path} to repository "${name}".`,
        ),
      });

      waitForTaskUrl(data.task, taskOptions)
        .then(() => {
          addAlert({
            id: data.task,
            title: t`Added ${relative_path} to repository "${name}".`,
            variant: 'success',
          });
          query();
        })
        .catch((e) => {
          // a failed task rejects with its error description, anything else
          // only means we lost track of it and it may still need the upload
          if (typeof e === 'string') {
            discardUpload(upload);
          }

          handleHttpError(
            t`Failed to add ${relative_path} to repository "${name}"`,
            () => null,
            (alert) => addAlert({ id: data.task, ...alert }),
          )(e);
        });
    });
}
