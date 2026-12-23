import './app.scss';
import { i18n } from '@lingui/core';
import { I18nProvider } from '@lingui/react';
import '@patternfly/patternfly/patternfly.scss';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { LoadConfig } from './bootstrap';
import './darkmode';
import './l10n';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element not found');
}

createRoot(rootElement).render(
  <StrictMode>
    <I18nProvider i18n={i18n}>
      <LoadConfig />
    </I18nProvider>
  </StrictMode>,
);
