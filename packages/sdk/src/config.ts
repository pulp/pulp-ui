let apiBasePath = '/pulp/api/v3';

function setApiBasePath(path: string): void {
  apiBasePath = path.replace(/\/$/, '');
}

function getApiBasePath(): string {
  return apiBasePath;
}

export { setApiBasePath, getApiBasePath };
