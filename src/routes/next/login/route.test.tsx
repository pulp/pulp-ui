import { i18n } from '@lingui/core';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import {
  INVALID_CREDENTIALS_ERROR,
  LoginClient,
} from '../../../entities/core/login/client';
import { StatusClient } from '../../../entities/core/status/client';
import { createNamedError } from '../../../lib/errors/named-error';
import { ThemeProvider } from '../../../lib/theme/theme-context';
import { LoginPage } from './route';

vi.mock('../../../entities/core/login/client');
vi.mock('../../../entities/core/status/client');

beforeAll(() => {
  i18n.load('en', {});
  i18n.activate('en');
});

afterEach(cleanup);

const renderLoginPage = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <MemoryRouter initialEntries={['/next/en-US/login']}>
          <Routes>
            <Route path='/next/:lang/login' element={children} />
          </Routes>
        </MemoryRouter>
      </ThemeProvider>
    </QueryClientProvider>
  );

  return render(<LoginPage />, { wrapper });
};

describe('Component: LoginPage', { tags: ['component'] }, () => {
  it('shows required-field errors on empty submit', async () => {
    renderLoginPage();
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));

    expect(await screen.findByText('Username is required')).toBeTruthy();
    expect(await screen.findByText('Password is required')).toBeTruthy();
    expect(LoginClient.login).not.toHaveBeenCalled();
  });

  it('submits the entered credentials', async () => {
    vi.mocked(LoginClient.login).mockResolvedValueOnce({
      href: '/pulp/api/v3/users/1/',
      prn: 'prn:auth.user:1',
      username: 'admin',
    });
    renderLoginPage();

    fireEvent.change(screen.getByLabelText('Username'), {
      target: { value: 'admin' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'admin' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));

    await waitFor(() =>
      expect(LoginClient.login).toHaveBeenCalledExactlyOnceWith({
        username: 'admin',
        password: 'admin',
      }),
    );
  });

  it('shows an invalid-credentials message on a 401', async () => {
    vi.mocked(LoginClient.login).mockRejectedValueOnce(
      createNamedError(INVALID_CREDENTIALS_ERROR, 'Invalid credentials'),
    );
    renderLoginPage();

    fireEvent.change(screen.getByLabelText('Username'), {
      target: { value: 'admin' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'wrong' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));

    expect(
      await screen.findByText('Invalid username or password.'),
    ).toBeTruthy();
  });

  it('shows a generic error on any other failure', async () => {
    vi.mocked(LoginClient.login).mockRejectedValueOnce(
      new Error('network down'),
    );
    renderLoginPage();

    fireEvent.change(screen.getByLabelText('Username'), {
      target: { value: 'admin' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'admin' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));

    expect(
      await screen.findByText('Something went wrong. Please try again.'),
    ).toBeTruthy();
  });

  it('shows the real system status once it loads', async () => {
    vi.mocked(StatusClient.retrieve).mockResolvedValueOnce({
      versions: [],
      isDatabaseConnected: true,
      onlineWorkerCount: 1,
      isRedisConnected: true,
    });
    renderLoginPage();

    expect(
      await screen.findByText('System Status: Services Operational'),
    ).toBeTruthy();
  });
});
