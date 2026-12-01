import { ApiError } from './client';

/** Friendly one-liner for any error from the API layer. */
export function describeError(error: unknown): string {
  if (error instanceof ApiError) {
    return error.status === 0
      ? 'No connection to the server. Check your internet and try again.'
      : error.message;
  }
  return 'Something went wrong. Please try again.';
}

/** Field -> message map from a backend validation error (400 with `errors`), if present. */
export function fieldErrorsOf(error: unknown): Record<string, string> {
  if (
    error instanceof ApiError &&
    error.body &&
    typeof error.body === 'object'
  ) {
    const errors = (error.body as { errors?: unknown }).errors;
    if (errors && typeof errors === 'object') {
      return errors as Record<string, string>;
    }
  }
  return {};
}
