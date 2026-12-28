import { t } from '@lingui/core/macro';
import { Button } from '@patternfly/react-core';
import { setApiBasePath } from '@pulp-ui/sdk/config';
import { type FC, useEffect, useMemo, useState } from 'react';
import { RouterProvider, createBrowserRouter } from 'react-router';
import { dataRoutes } from './app-routes';
import { LoadingSpinner } from './components/loading-spinner';
import { Alert } from './components/patternfly-wrappers/l10n';
import { type PulpUiConfig, configFallback, loadConfig } from './ui-config';

function stripLocaleQueryParams(): void {
  const searchParams = new URLSearchParams(window.location.search);

  if (!searchParams.has('lang') && !searchParams.has('pseudolocalization')) {
    return;
  }

  searchParams.delete('lang');
  searchParams.delete('pseudolocalization');

  const query = searchParams.toString();

  let url: string = window.location.pathname;
  if (query) {
    url = `${window.location.pathname}?${query}`;
  }

  window.history.pushState(null, '', url);
}

function redirect(UI_BASE_PATH: string): void {
  if (!window.location.pathname.startsWith(UI_BASE_PATH)) {
    window.history.pushState(null, '', UI_BASE_PATH);
    return;
  }

  stripLocaleQueryParams();
}

const AppRouter: FC<{ config: PulpUiConfig }> = ({ config }) => {
  const router = useMemo(
    () =>
      createBrowserRouter(dataRoutes, {
        basename: config.UI_BASE_PATH,
      }),
    [config.UI_BASE_PATH],
  );

  return <RouterProvider router={router} />;
};

const LoadConfig: FC = () => {
  const [config, setConfig] = useState<PulpUiConfig | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const applyConfig = (): void => {
    loadConfig()
      .then((resolvedConfig) => {
        redirect(resolvedConfig.UI_BASE_PATH);
        setApiBasePath(resolvedConfig.API_BASE_PATH);
        setLoading(false);
        setConfig(resolvedConfig);
      })
      .catch((error: unknown) => {
        setLoading(false);
        setError(error);
      });
  };

  useEffect(() => {
    applyConfig();
  }, []);

  const onRetry = (): void => {
    setLoading(true);
    setError(null);
    applyConfig();
  };

  const onFallback = (): void => {
    const fallbackConfig = configFallback();
    redirect(fallbackConfig.UI_BASE_PATH);
    setApiBasePath(fallbackConfig.API_BASE_PATH);
    setConfig(fallbackConfig);
    setError(null);
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error || !config) {
    return (
      <Alert
        variant='danger'
        isInline={true}
        title={t`Error loading /pulp-ui-config.json`}
      >
        {String(error)}
        <Button variant='link' onClick={onRetry}>{t`Retry`}</Button>
        <Button
          variant='link'
          onClick={onFallback}
        >{t`Fall back to defaults`}</Button>
      </Alert>
    );
  }

  return <AppRouter config={config} />;
};

export { LoadConfig };
