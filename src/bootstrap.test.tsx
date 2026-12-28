import { setApiBasePath } from '@pulp-ui/sdk/config';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type * as ReactRouter from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LoadConfig } from './bootstrap';
import { configFallback, loadConfig } from './ui-config';

vi.mock('./ui-config');
vi.mock('@pulp-ui/sdk/config');
vi.mock('react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof ReactRouter>();
  return {
    ...actual,
    createBrowserRouter: vi.fn(() => ({})),
    RouterProvider: () => <div data-testid='router-provider' />,
  };
});

const validConfig = {
  API_BASE_PATH: '/pulp/api/v3/',
  UI_BASE_PATH: '/ui/',
  UI_EXTERNAL_LOGIN_URI: null,
  EXTRA_VERSION: '',
};

describe('Component: LoadConfig', { tags: ['component'] }, () => {
  beforeEach(() => {
    window.history.pushState(null, '', '/ui/');
  });

  afterEach(() => {
    cleanup();
    vi.resetAllMocks();
  });

  it('shows a loading spinner before the config resolves', () => {
    vi.mocked(loadConfig).mockReturnValueOnce(
      new Promise(() => {
        // NOTE: intentionally never resolves - keeps LoadConfig stuck on the loading spinner
      }),
    );

    render(<LoadConfig />);

    expect(screen.getByRole('progressbar')).toBeTruthy();
  });

  it('renders the router once config resolves', async () => {
    vi.mocked(loadConfig).mockResolvedValueOnce(validConfig);

    render(<LoadConfig />);

    expect(await screen.findByTestId('router-provider')).toBeTruthy();
  });

  it('calls setApiBasePath with the resolved config', async () => {
    vi.mocked(loadConfig).mockResolvedValueOnce(validConfig);

    render(<LoadConfig />);

    await vi.waitFor(() =>
      expect(setApiBasePath).toHaveBeenCalledExactlyOnceWith(
        validConfig.API_BASE_PATH,
      ),
    );
  });

  it('shows the fallback alert when the config fails to load', async () => {
    vi.mocked(loadConfig).mockRejectedValueOnce(
      new Error('500: Internal Server Error'),
    );

    render(<LoadConfig />);

    expect(await screen.findByText(/500: Internal Server Error/)).toBeTruthy();
  });

  it('recovers via the fallback button', async () => {
    vi.mocked(loadConfig).mockRejectedValueOnce(new Error('offline'));
    vi.mocked(configFallback).mockReturnValueOnce(validConfig);

    render(<LoadConfig />);

    fireEvent.click(await screen.findByText('Fall back to defaults'));

    expect(await screen.findByTestId('router-provider')).toBeTruthy();
    expect(setApiBasePath).toHaveBeenCalledExactlyOnceWith(
      validConfig.API_BASE_PATH,
    );
  });

  it('recovers via retry once the second attempt succeeds', async () => {
    vi.mocked(loadConfig)
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce(validConfig);

    render(<LoadConfig />);

    fireEvent.click(await screen.findByText('Retry'));

    expect(await screen.findByTestId('router-provider')).toBeTruthy();
  });

  it('redirects to the UI base path when navigating outside of it', async () => {
    window.history.pushState(null, '', '/other/path');
    vi.mocked(loadConfig).mockResolvedValueOnce(validConfig);

    render(<LoadConfig />);

    await vi.waitFor(() =>
      expect(window.location.pathname).toStrictEqual(validConfig.UI_BASE_PATH),
    );
  });

  it('strips lang and pseudolocalization query params once on the UI base path', async () => {
    window.history.pushState(
      null,
      '',
      '/ui/?lang=es&pseudolocalization=1&foo=bar',
    );
    vi.mocked(loadConfig).mockResolvedValueOnce(validConfig);

    render(<LoadConfig />);

    await vi.waitFor(() =>
      expect(window.location.search).toStrictEqual('?foo=bar'),
    );
  });
});
