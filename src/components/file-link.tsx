import { t } from '@lingui/core/macro';
import { Button } from '@patternfly/react-core';
import DownloadIcon from '@patternfly/react-icons/dist/esm/icons/download-icon';
import { useState } from 'react';
import { handleHttpError } from 'src/utilities/fail-alerts';
import { fileUrl } from 'src/utilities/file-url';
import { fileVersionUrl } from 'src/utilities/file-version-url';

interface IProps {
  addAlert: (alert) => void;
  // where this version of the file is already served from, if anywhere
  baseUrl?: string;
  contentHref: string;
  relativePath: string;
  // the version to download from, default: the newest one with this file
  versionHref?: string;
}

function startDownload(url: string) {
  const link = document.createElement('a');
  link.href = url;
  link.download = '';
  document.body.appendChild(link);
  link.click();
  link.remove();
}

// Path of a file in a file repository, downloads the file
export const FileLink = ({
  addAlert,
  baseUrl,
  contentHref,
  relativePath,
  versionHref,
}: IProps) => {
  const [loading, setLoading] = useState(false);

  if (baseUrl) {
    return (
      <a download href={fileUrl(baseUrl, relativePath)}>
        {relativePath} <DownloadIcon />
      </a>
    );
  }

  const download = () => {
    setLoading(true);
    fileVersionUrl({ contentHref, relativePath, versionHref })
      .then(startDownload)
      .catch(
        handleHttpError(
          t`Failed to download ${relativePath}`,
          () => null,
          addAlert,
        ),
      )
      .then(() => setLoading(false));
  };

  return (
    <Button
      icon={<DownloadIcon />}
      iconPosition='end'
      isDisabled={loading}
      isInline
      isLoading={loading}
      onClick={download}
      variant='link'
    >
      {relativePath}
    </Button>
  );
};
