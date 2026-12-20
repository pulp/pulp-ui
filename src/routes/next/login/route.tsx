import { zodResolver } from '@hookform/resolvers/zod';
import { t } from '@lingui/core/macro';
import { HelperText, HelperTextItem } from '@patternfly/react-core';
import { useMutation, useQuery } from '@tanstack/react-query';
import type { FC } from 'react';
import { Controller, useForm } from 'react-hook-form';
import PulpLogo from 'static/images/pulp_logo.png';
import { LanguageSelector } from '../../../components/molecules/language-selector/language-selector';
import { StatusIndicator } from '../../../components/molecules/status-indicator/status-indicator';
import { statusPresentation } from '../../../components/molecules/status-indicator/status-presentation';
import { TextField } from '../../../components/molecules/text-field/text-field';
import { ThemeToggle } from '../../../components/molecules/theme-toggle/theme-toggle';
import {
  INVALID_CREDENTIALS_ERROR,
  LoginClient,
} from '../../../entities/core/login/client';
import {
  type Credentials,
  credentialsSchema,
} from '../../../entities/core/login/model';
import { StatusClient } from '../../../entities/core/status/client';
import { isNamedError } from '../../../lib/errors/named-error';
import { useLang } from '../../../lib/l10n/use-lang';
import './login.css';

const loginPath = 'login';

const LoginPage: FC = () => {
  const { lang, setLang } = useLang();
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Credentials>({
    resolver: zodResolver(credentialsSchema),
    defaultValues: { username: '', password: '' },
  });

  const loginMutation = useMutation({
    mutationFn: (credentials: Credentials) => LoginClient.login(credentials),
    onSuccess: (login) => {
      // TODO: Add redirect to new dashboard page.
      console.log('Logged in as', login.username);
    },
  });

  const statusQuery = useQuery({
    queryKey: ['status'],
    queryFn: () => StatusClient.retrieve(),
  });

  const onSubmit = (credentials: Credentials): void => {
    loginMutation.mutate(credentials);
  };

  return (
    <div className='pulp-login-page'>
      <div className='pulp-login-topbar'>
        <LanguageSelector lang={lang} onChange={setLang} />
        <ThemeToggle />
      </div>

      <div className='pulp-login-main'>
        <div className='pulp-login-card'>
          <img className='pulp-login-logo' src={PulpLogo} alt='Pulp' />
          <h1 className='pulp-login-heading'>
            {t({ id: 'login.heading', message: 'Sign in to Pulp' })}
          </h1>
          <p className='pulp-login-subtext'>
            {t({
              id: 'login.subtext',
              message: 'Use your Pulp account credentials to continue.',
            })}
          </p>
          <form className='pulp-login-form' onSubmit={handleSubmit(onSubmit)}>
            <Controller
              name='username'
              control={control}
              render={({ field }) => (
                <TextField
                  id='username'
                  label={t({ id: 'login.username.label', message: 'Username' })}
                  value={field.value}
                  onInputChange={(_, value) => field.onChange(value)}
                  error={errors.username?.message}
                />
              )}
            />
            <Controller
              name='password'
              control={control}
              render={({ field }) => (
                <TextField
                  id='password'
                  label={t({ id: 'login.password.label', message: 'Password' })}
                  type='password'
                  value={field.value}
                  onInputChange={(_, value) => field.onChange(value)}
                  error={errors.password?.message}
                />
              )}
            />
            <div className='pulp-login-actions'>
              {loginMutation.isError && (
                <div role='alert'>
                  <HelperText>
                    <HelperTextItem variant='error' hasIcon>
                      {isNamedError(
                        loginMutation.error,
                        INVALID_CREDENTIALS_ERROR,
                      )
                        ? t({
                            id: 'login.invalidCredentials',
                            message: 'Invalid username or password.',
                          })
                        : t({
                            id: 'login.genericError',
                            message: 'Something went wrong. Please try again.',
                          })}
                    </HelperTextItem>
                  </HelperText>
                </div>
              )}
              <button
                className='pulp-login-submit'
                type='submit'
                disabled={loginMutation.isPending}
              >
                {t({ id: 'login.submit', message: 'Sign In' })}
              </button>
            </div>
          </form>
          <p className='pulp-login-forgot'>
            {t({
              id: 'login.forgot',
              message: 'Forgot password? Contact an admin',
            })}
          </p>
        </div>
      </div>
      <div className='pulp-login-footer'>
        {statusQuery.data ? (
          <StatusIndicator {...statusPresentation(statusQuery.data)} />
        ) : (
          <StatusIndicator
            tone='neutral'
            text={t({
              id: 'login.status.checking',
              message: 'Checking system status...',
            })}
          />
        )}
      </div>
    </div>
  );
};

export { LoginPage, loginPath };
