import { useEffect, useState } from 'react';
import { fileRepositoryFileRemoveAction } from 'src/actions/file-repository-file-remove';
import { FileDistributionAPI } from 'src/api/file-distribution';
import { type FileRepositoryType } from 'src/api/file-repository';
import { LoadingSpinner } from 'src/components';
import { repositoryDistro } from 'src/utilities/repository-distro';
import { FileList } from './file-list';

interface TabProps {
  item: FileRepositoryType;
  actionContext: {
    addAlert: (alert) => void;
    hasPermission: (name: string) => boolean;
    query: () => void;
  };
}

export const FilesTab = ({
  item,
  actionContext: { addAlert, hasPermission, query },
}: TabProps) => {
  const [baseUrl, setBaseUrl] = useState<string>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // without autopublish, the latest version may not be the one being served
    (item.autopublish
      ? repositoryDistro(item.name, item.pulp_href, FileDistributionAPI)
      : Promise.resolve(null)
    )
      .then((distribution) => setBaseUrl(distribution?.base_url))
      .catch(() => setBaseUrl(null))
      .then(() => setLoading(false));
  }, [item.pulp_href]);

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <FileList
      actionContext={{ addAlert, hasPermission, refresh: query }}
      baseUrl={baseUrl}
      listItemActions={[fileRepositoryFileRemoveAction(item)]}
      versionHref={item.latest_version_href}
    />
  );
};
