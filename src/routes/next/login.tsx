import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { type FC, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { LanguageSelector } from '../../components/molecules/language-selector/language-selector';
import { TextField } from '../../components/molecules/text-field/text-field';
import { ThemeToggle } from '../../components/molecules/theme-toggle/theme-toggle';
import { LoginClient } from '../../entities/core/login/client';
import {
  type Credentials,
  credentialsSchema,
} from '../../entities/core/login/model';
import { StatusClient } from '../../entities/core/status/client';
import type { LanguageCode } from '../../lib/l10n/languages';

const loginPath = '/next/login';

const LoginPage: FC = () => {
  // TODO: Replace with a path based language parameter
  const [lang, setLang] = useState<LanguageCode>('en');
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

  // TODO: Implement Status check
  // const statusQuery = useQuery({
  //   queryKey: ['status'],
  //   queryFn: () => StatusClient.retrieve(),
  // });

  const onSubmit = (credentials: Credentials): void => {
    loginMutation.mutate(credentials);
  };

  return (
    <div>
      <div>
        <LanguageSelector lang={lang} onChange={setLang} />
        <ThemeToggle />
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Controller
          name='username'
          control={control}
          render={({ field }) => (
            <TextField
              id='username'
              label='Username'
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
              label={'Password'}
              type='password'
              value={field.value}
              onInputChange={(_, value) => field.onChange(value)}
              error={errors.password?.message}
            />
          )}
        />
        <button type='submit' disabled={loginMutation.isPending}>
          Sign In
        </button>
      </form>
    </div>
  );
};

export { LoginPage, loginPath };
