import type { OpenApiDocument } from 'orval';
import { describe, expect, it } from 'vitest';
import { stripGeneratedPrefix } from './strip-generated-prefix';

function buildSpec(paths: OpenApiDocument['paths']): OpenApiDocument {
  const spec: OpenApiDocument = {
    openapi: '3.0.1',
    info: { title: 'Test', version: '1.0.0' },
  };

  if (paths !== undefined) {
    spec.paths = paths;
  }

  return spec;
}

describe('Unit: stripGeneratedPrefix', { tags: ['unit'] }, () => {
  it('strips the generated prefix from a matching path', () => {
    const loginPathItem = { post: {} };
    const spec = buildSpec({ '/pulp/api/v3/login/': loginPathItem });

    const result = stripGeneratedPrefix(spec);

    expect(result.paths).toStrictEqual({ '/login/': loginPathItem });
  });

  it('leaves a path unchanged when it does not have the generated prefix', () => {
    const whoamiPathItem = { get: {} };
    const spec = buildSpec({
      '/npm/{pulp_domain}/{path}/-/whoami': whoamiPathItem,
    });

    const result = stripGeneratedPrefix(spec);

    expect(result.paths).toStrictEqual({
      '/npm/{pulp_domain}/{path}/-/whoami': whoamiPathItem,
    });
  });

  it('strips the prefic independently on multiple paths', () => {
    const spec = buildSpec({
      '/pulp/api/v3/login/': { post: {} },
      '/pulp/api/v3/status/': { get: {} },
    });

    const result = stripGeneratedPrefix(spec);

    expect(Object.keys(result.paths ?? {})).toStrictEqual([
      '/login/',
      '/status/',
    ]);
  });

  it('preserves other spec-level field unchanged', () => {
    const spec = buildSpec({ '/pulp/api/v3/login/': { post: {} } });

    const result = stripGeneratedPrefix(spec);

    expect(result.openapi).toStrictEqual('3.0.1');
    expect(result.info).toStrictEqual({ title: 'Test', version: '1.0.0' });
  });

  it('returns an empty paths object when the spec has no paths', () => {
    const spec = buildSpec(undefined);

    const result = stripGeneratedPrefix(spec);

    expect(result.paths).toStrictEqual({});
  });

  it('does not strip when the prefix match is not a full path segment', () => {
    const pathItem = { get: {} };
    const spec = buildSpec({ '/pulp/api/v31/foo': pathItem });

    const result = stripGeneratedPrefix(spec);

    expect(result.paths).toStrictEqual({ '/pulp/api/v31/foo': pathItem });
  });
});
