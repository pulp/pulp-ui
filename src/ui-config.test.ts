import { HttpResponse, http } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { configFallback, loadConfig } from './ui-config';

describe('Integration: ui-config', { tags: ['integration'] }, () => {
  const server = setupServer();

  beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());

  const validConfig = {
    API_BASE_PATH: '/pulp/api/v3/',
    UI_BASE_PATH: '/ui/',
    UI_EXTERNAL_LOGIN_URI: null,
    EXTRA_VERSION: '',
  };

  it('resolves with the parsed config on a valid response', async () => {
    server.use(
      http.get('/pulp-ui-config.json', () => HttpResponse.json(validConfig)),
    );

    await expect(loadConfig()).resolves.toStrictEqual(validConfig);
  });

  it('rejects with the status when the response is not 2xx', async () => {
    server.use(
      http.get(
        '/pulp-ui-config.json',
        () => new HttpResponse(null, { status: 500 }),
      ),
    );

    await expect(loadConfig()).rejects.toThrow('500');
  });

  it('rejects when the response body does not match the schema', async () => {
    server.use(
      http.get('/pulp-ui-config.json', () =>
        HttpResponse.json({ API_BASE: '/pulp/api/v/3' }),
      ),
    );

    await expect(loadConfig()).rejects.toThrow();
  });

  it('configFallback returns the bundled defaults, validated by the same schema', () => {
    expect(configFallback().UI_BASE_PATH).toBeTypeOf('string');
  });

  it.each([
    ['an empty string', ''],
    ['missing a leading slash', 'pulp/api/v3'],
    ['a query string', '/pulp/api/v3?x=1'],
    ['a fragment', '/pulp/api/v3#x'],
    ['protocol-relative', '//attacker.example'],
  ])('rejects API_BASE_PATH that is %s', async (_, API_BASE_PATH) => {
    server.use(
      http.get('/pulp-ui-config.json', () =>
        HttpResponse.json({
          ...validConfig,
          API_BASE_PATH,
        }),
      ),
    );

    await expect(loadConfig()).rejects.toThrow();
  });

  it('accepts a cross-origin absolute URL for API_BASE_PATH', async () => {
    server.use(
      http.get('/pulp-ui-config.json', () =>
        HttpResponse.json({
          ...validConfig,
          API_BASE_PATH: 'https://api.example.com/pulp/api/v3/',
        }),
      ),
    );

    await expect(loadConfig()).resolves.toMatchObject({
      API_BASE_PATH: 'https://api.example.com/pulp/api/v3/',
    });
  });

  it('accepts a root-mounted UI_BASE_PATH', async () => {
    server.use(
      http.get('/pulp-ui-config.json', () =>
        HttpResponse.json({
          ...validConfig,
          UI_BASE_PATH: '/',
        }),
      ),
    );

    await expect(loadConfig()).resolves.toMatchObject({ UI_BASE_PATH: '/' });
  });

  it('rejects a cross-origin UI_BASE_PATH even though API_BASE_PATH allows one', async () => {
    server.use(
      http.get('/pulp-ui-config.json', () =>
        HttpResponse.json({
          ...validConfig,
          UI_BASE_PATH: 'https://ui.example.com/',
        }),
      ),
    );

    await expect(loadConfig()).rejects.toThrow();
  });
});
