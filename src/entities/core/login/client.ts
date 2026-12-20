import { loginRead, login as postLogin } from '@pulp-ui/sdk/core/login';
import { createNamedError } from 'src/lib/errors/named-error';
import { isApiError } from '../../../lib/errors/is-api-error';
import {
  type Credentials,
  type Login,
  credentialsCodec,
  loginResponseCodec,
} from './model';

const INVALID_CREDENTIALS_ERROR = 'InvalidCredentialsError';

async function retrieve(): Promise<Login> {
  return loginResponseCodec.decode(await loginRead());
}

async function login(credentials: Credentials): Promise<Login> {
  const authorisation = credentialsCodec.encode(credentials);
  try {
    return loginResponseCodec.decode(
      await postLogin({ headers: { Authorization: authorisation } }),
    );
  } catch (error) {
    if (isApiError(error) && error.status === 401) {
      throw createNamedError(INVALID_CREDENTIALS_ERROR, 'Invalid credentials');
    }
    throw error;
  }
}

export const LoginClient = { retrieve, login };
export { INVALID_CREDENTIALS_ERROR };
