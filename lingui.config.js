import { defineConfig } from '@lingui/cli';
import { formatter } from '@lingui/format-po';

export default defineConfig({
  catalogs: [
    {
      path: '<rootDir>/locale/{locale}',
      include: ['<rootDir>/src'],
      exclude: [
        '<rootDir>/src/routes/next',
        '<rootDir>/src/components/molecules',
        '<rootDir>/src/lib/l10n',
      ],
    },
  ],
  format: formatter({ lineNumbers: false }),
  locales: ['en', 'es', 'fr', 'ko', 'nl', 'ja', 'zh'],
  sourceLocale: 'en',
});
