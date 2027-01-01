import DownloadIcon from '@patternfly/react-icons/dist/esm/icons/download-icon';

interface IProps {
  // where the repository is served from, if anywhere
  baseUrl?: string;
  relativePath: string;
}

// relative_path may contain folders, so encode everything but the slashes
const fileUrl = (baseUrl: string, relativePath: string) =>
  baseUrl.replace(/\/?$/, '/') +
  relativePath.split('/').map(encodeURIComponent).join('/');

// Path of a file in a file repository, downloads the file when possible
export const FileLink = ({ baseUrl, relativePath }: IProps) =>
  baseUrl ? (
    <a download href={fileUrl(baseUrl, relativePath)}>
      {relativePath} <DownloadIcon />
    </a>
  ) : (
    <>{relativePath}</>
  );
