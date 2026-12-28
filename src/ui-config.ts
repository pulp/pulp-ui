import { z } from 'zod';
import defaults from '../pulp-ui-config.json';

const SAME_ORIGIN_PATH_PATTERN = /^\/(?!\/)[^?#]*$/;

const sameOriginPathSchema = z
  .string()
  .regex(
    SAME_ORIGIN_PATH_PATTERN,
    'must be on a same-origin path starting with a single "/"',
  );

function isValidApiBasePath(value: string): boolean {
  if (value === '') {
    return false;
  }

  if (URL.canParse(value)) {
    const url = new URL(value);
    return url.search === '' && url.hash === '';
  }

  return SAME_ORIGIN_PATH_PATTERN.test(value);
}

const apiBasePathSchema = z
  .string()
  .refine(
    isValidApiBasePath,
    'must be an absolute ULR or a same-origin path starting with a single "/"',
  );

const pulpUiConfigSchema = z.object({
  API_BASE_PATH: apiBasePathSchema,
  UI_BASE_PATH: sameOriginPathSchema,
  UI_EXTERNAL_LOGIN_URI: z.string().nullable(),
  EXTRA_VERSION: z.string().nullable(),
});

type PulpUiConfig = z.infer<typeof pulpUiConfigSchema>;

let config: PulpUiConfig | null = null;

async function loadConfig(): Promise<PulpUiConfig> {
  const response = await fetch('/pulp-ui-config.json');

  if (!response.ok) {
    throw new Error(`${response.status} - ${response.statusText}`);
  }

  const data: unknown = await response.json();

  config = pulpUiConfigSchema.parse(data);
  return config;
}

function configFallback(): PulpUiConfig {
  config = pulpUiConfigSchema.parse(defaults);
  return config;
}

export { loadConfig, configFallback, config };
export type { PulpUiConfig };
