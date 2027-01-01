import { plural, t } from '@lingui/core/macro';
import {
  Button,
  Form,
  FormGroup,
  Modal,
  Progress,
  TextInput,
} from '@patternfly/react-core';
import { useEffect, useRef, useState } from 'react';
import { type FileRepositoryType } from 'src/api/file-repository';
import { Alert, FileUpload, FormFieldHelper } from 'src/components';
import { errorMessage } from 'src/utilities/fail-alerts';
import { getHumanSize } from 'src/utilities/get-human-size';
import { isValidRelativePath } from 'src/utilities/is-valid-relative-path';
import { mapErrorMessages } from 'src/utilities/map-error-messages';
import { uploadFile } from 'src/utilities/upload-file';

interface IProps {
  closeAction: () => void;
  repository: FileRepositoryType;
  // gets the pulp_href of the finished upload
  submitAction: (upload: string, relativePath: string) => Promise<void>;
}

const describeError = (e) => {
  if (!e.response) {
    return e.toString();
  }

  const { status, statusText } = e.response;
  return errorMessage(
    status,
    statusText,
    Object.values(mapErrorMessages(e)).join(' '),
  );
};

export const FileUploadModal = ({
  closeAction,
  repository,
  submitAction,
}: IProps) => {
  const [file, setFile] = useState<File>(null);
  const [path, setPath] = useState('');
  const [uploaded, setUploaded] = useState<number>(null);
  const [error, setError] = useState<string>(null);
  const abortController = useRef<AbortController>(null);

  const uploading = uploaded !== null;
  const retained = repository.retain_repo_versions;

  // leaving the page cancels the upload
  useEffect(() => () => abortController.current?.abort(), []);

  const selectFile = (selected: File | null) => {
    setFile(selected);
    setPath(selected?.name || '');
    setError(null);
  };

  const pathError =
    path && !isValidRelativePath(path)
      ? t`The path can't contain spaces, "?" or "#", start or end with a slash, or have empty, "." or ".." folders.`
      : null;
  const fileError =
    file?.size === 0 ? t`Pulp does not accept empty files.` : null;

  const submit = () => {
    const controller = new AbortController();
    abortController.current = controller;
    setError(null);
    setUploaded(0);

    uploadFile(file, { onProgress: setUploaded, signal: controller.signal })
      .then((upload) => submitAction(upload, path))
      .then(closeAction)
      .catch((e) => {
        if (!controller.signal.aborted) {
          setError(describeError(e));
          setUploaded(null);
        }
      });
  };

  const cancel = () => {
    abortController.current?.abort();
    closeAction();
  };

  return (
    <Modal
      actions={[
        <Button
          key='upload'
          isDisabled={!file || !path || !!pathError || !!fileError || uploading}
          onClick={submit}
          variant='primary'
        >
          {t`Upload`}
        </Button>,
        <Button key='cancel' onClick={cancel} variant='link'>
          {t`Cancel`}
        </Button>,
      ]}
      isOpen
      onClose={cancel}
      title={t`Upload file to ${repository.name}`}
      variant='medium'
    >
      <Form
        onSubmit={(e) => {
          e.preventDefault();
        }}
      >
        {retained ? (
          <Alert
            isInline
            title={plural(retained, {
              one: 'This repository keeps only its latest version, so a file you replace or remove cannot be restored.',
              other:
                'This repository keeps only its # latest versions, older ones are deleted.',
            })}
            variant='warning'
          >
            {t`To keep every version, edit the repository and leave the retained number of versions blank.`}
          </Alert>
        ) : null}
        {!repository.autopublish ? (
          <Alert
            isInline
            title={t`Autopublish is disabled, so the file can't be downloaded until the new version is published.`}
            variant='warning'
          />
        ) : null}

        <FormGroup fieldId='upload-file' isRequired label={t`File`}>
          <FileUpload
            filename={file?.name || ''}
            hideDefaultPreview
            id='upload-file'
            isDisabled={uploading}
            onClearClick={() => selectFile(null)}
            onFileInputChange={(_event, selected) => selectFile(selected)}
          />
          <FormFieldHelper variant={fileError ? 'error' : 'default'}>
            {fileError || (file ? getHumanSize(file.size) : null)}
          </FormFieldHelper>
        </FormGroup>

        <FormGroup fieldId='relative_path' isRequired label={t`Path`}>
          <TextInput
            id='relative_path'
            isDisabled={uploading}
            isRequired
            onChange={(_event, value) => setPath(value)}
            validated={pathError ? 'error' : 'default'}
            value={path}
          />
          <FormFieldHelper variant={pathError ? 'error' : 'default'}>
            {pathError ||
              t`Path within the repository, can include folders. If there already is a file at this path, the new version of the repository replaces it.`}
          </FormFieldHelper>
        </FormGroup>

        {uploading ? (
          <Progress
            aria-label={t`Upload progress`}
            label={t`${getHumanSize(uploaded)} of ${getHumanSize(file.size)}`}
            max={file.size}
            measureLocation='outside'
            value={uploaded}
            valueText={t`${getHumanSize(uploaded)} of ${getHumanSize(file.size)}`}
          />
        ) : null}
        {error ? (
          <Alert isInline title={t`Upload failed`} variant='danger'>
            {error}
          </Alert>
        ) : null}
      </Form>
    </Modal>
  );
};
