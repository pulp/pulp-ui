import { t } from '@lingui/core/macro';
import { LoginResponse } from '@pulp-ui/sdk/core/models/login/login-response.zod';
import { loginUpdateResponseUsernameMax } from '@pulp-ui/sdk/core/models/login/login-update-response.zod';
import { z } from 'zod';

const pulpHrefSchema = z
  .string()
  .startsWith('/')
  .refine((value) => !value.startsWith('//'), {
    error: 'pulp_href must not have a leading double slash',
  })
  .refine((value) => !/\s/.test(value), {
    error: 'pulp_href must not contain whitespace',
  });

const loginDomainSchema = z.object({
  href: pulpHrefSchema,
  prn: z.string(),
  username: z.string(),
});

const loginResponseRequired = LoginResponse.extend({
  pulp_href: pulpHrefSchema,
}).required({
  pulp_href: true,
  prn: true,
  username: true,
});

type Login = z.infer<typeof loginDomainSchema>;

const loginResponseCodec = z.codec(loginResponseRequired, loginDomainSchema, {
  decode: ({ pulp_href, prn, username }) => ({
    href: pulp_href,
    prn,
    username,
  }),
  encode: () => {
    throw new Error('LoginResponse is server-issued; encode is not supported.');
  },
});

const credentialsSchema = z.object({
  username: z
    .string()
    .min(1, {
      error: () =>
        t({
          id: 'credentials.schema.username.min',
          message: 'Username is required',
        }),
    })
    .refine((value) => !value.includes(':'), {
      error: () =>
        t({
          id: 'credentials.schema.username.colon',
          message: 'Username must not contain a colon.',
        }),
    })
    .max(loginUpdateResponseUsernameMax),
  password: z
    .string()
    .min(1, {
      error: () =>
        t({
          id: 'credentials.schema.password.min',
          message: 'Password is required',
        }),
    }),
});

type Credentials = z.infer<typeof credentialsSchema>;

const credentialsCodec = z.codec(z.string(), credentialsSchema, {
  decode: () => {
    throw new Error(
      'A Basic Auth header cannot be decoded back into user credentials.',
    );
  },
  encode: ({ username, password }) => {
    const bytes = new TextEncoder().encode(`${username}:${password}`);
    let binary = '';
    bytes.forEach((byte) => {
      binary += String.fromCharCode(byte);
    });
    return `Basic ${btoa(binary)}`;
  },
});

export { loginResponseCodec, credentialsCodec, credentialsSchema };
export type { Login, Credentials };
