interface ApiError extends Error {
  status: number;
  data: unknown;
}

const isApiError = (error: unknown): error is ApiError => {
  if (!(error instanceof Error)) {
    return false;
  }

  if (!('status' in error)) {
    return false;
  }

  return typeof Reflect.get(error, 'status') === 'number';
};

export { isApiError };
export type { ApiError };
