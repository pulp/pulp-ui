import { z } from 'zod';
import defaults from '../pulp-ui-config.json';

const pulpUiConfigSchema = z.object({
  API_BASE_PATH: z.string(),
  UI_BASE_PATH: z.string(),
  UI_EXTERNAL_LOGIN_URI: z.string().nullable(),
  EXTRA_VERSION: z.string(),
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
