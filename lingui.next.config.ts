import { defineConfig } from '@lingui/cli';
import { formatter } from '@lingui/format-po';

export default defineConfig({
  catalogs: [
    {
      path: '<rootDir>/locale/next/{locale}',
      include: [
        '<rootDir>/src/routes/next',
        '<rootDir>/src/components/molecules',
        '<rootDir>/src/lib/l10n',
        '<rootDir>/src/entities',
      ],
    },
  ],
  format: formatter({ lineNumbers: false }),
  locales: ['en', 'es'],
  sourceLocale: 'en',
});
