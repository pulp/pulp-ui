// Same rule as relative_path_validator in pulpcore. Checked here as well,
// since Pulp only gets to see the path after the whole file is uploaded.
const forbidden = /[\s?#]|\/\.{0,2}\//;

export const isValidRelativePath = (path: string) =>
  // slashes at both ends, so that leading and trailing ones are caught too
  !forbidden.test(`/${path}/`);
