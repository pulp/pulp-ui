interface NamedError<Name extends string> extends Error {
  name: Name;
}

const createNamedError = <Name extends string>(
  name: Name,
  message: string,
): NamedError<Name> => Object.assign(new Error(message), { name });

const isNamedError = <Name extends string>(
  error: unknown,
  name: Name,
): error is NamedError<Name> => error instanceof Error && error.name === name;

export { createNamedError, isNamedError };
export type { NamedError };
