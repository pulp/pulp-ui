import { lingui } from '@lingui/vite-plugin';
import { resolve } from 'node:path';
import { configDefaults, defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [lingui({ macroTransform: true })],
  resolve: {
    alias: {
      src: resolve(__dirname, 'src'),
      static: resolve(__dirname, 'static'),
    },
  },
  test: {
    environment: 'happy-dom',
    tags: [
      {
        name: 'integration',
        description:
          'ACL client functions tested against MSW-mocked Pulp responses - not a real backend',
      },
      {
        name: 'unit',
        description:
          'Pure functions, Zod schemas, and ACL codecs - no network or DOM',
      },
      {
        name: 'component',
        description:
          'React components rendered with RTL in happy-dom - no network',
      },
    ],
    coverage: {
      provider: 'v8',
      exclude: [
        '**/*.zod.*',
        '**/*.css',
        'packages/sdk/src/core/**',
        'packages/sdk/dist/**',
        'static/**',
        'locale/**',
      ],
    },
    exclude: [...configDefaults.exclude],
  },
});
