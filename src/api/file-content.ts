import { PulpAPI } from './pulp';

interface FileContentType {
  pulp_href: string;
  pulp_created: string;
  relative_path: string;
  sha256: string;
}

const base = new PulpAPI();

export const FileContentAPI = {
  create: (data) => base.http.post(`content/file/files/`, data),

  get: (href) => base.http.get(href),

  list: (params?) => base.list(`content/file/files/`, params),
};

export type { FileContentType };
