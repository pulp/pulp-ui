// relative_path may contain folders, so encode everything but the slashes
export const fileUrl = (baseUrl: string, relativePath: string) =>
  baseUrl.replace(/\/?$/, '/') +
  relativePath.split('/').map(encodeURIComponent).join('/');
