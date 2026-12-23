import type { OpenApiDocument, OpenApiPathItemObject } from 'orval';

const GENERATED_API_PATH_PREFIX = '/pulp/api/v3';

function stripPrefix(path: string): string {
  if (
    path !== GENERATED_API_PATH_PREFIX &&
    !path.startsWith(`${GENERATED_API_PATH_PREFIX}/`)
  ) {
    return path;
  }
  return path.slice(GENERATED_API_PATH_PREFIX.length);
}

function stripGeneratedPrefix(spec: OpenApiDocument): OpenApiDocument {
  const paths: Record<string, OpenApiPathItemObject> = {};

  for (const [path, pathItem] of Object.entries(spec.paths ?? {})) {
    paths[stripPrefix(path)] = pathItem;
  }

  return { ...spec, paths };
}

export { stripGeneratedPrefix };
