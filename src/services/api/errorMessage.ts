import type { SerializedError } from '@reduxjs/toolkit';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

export type ApiError = FetchBaseQueryError | SerializedError | undefined;

const hasMessage = (data: unknown): data is { message: string } =>
  typeof data === 'object' &&
  data !== null &&
  typeof (data as { message?: unknown }).message === 'string';

export const isFetchBaseQueryError = (
  error: unknown,
): error is FetchBaseQueryError =>
  typeof error === 'object' && error !== null && 'status' in error;

/** Turns an RTK Query or thrown error into a short message for the user. */
export function getErrorMessage(
  error: ApiError | unknown,
  fallback = 'Something went wrong. Please try again.',
): string {
  if (!error) {
    return fallback;
  }
  if (isFetchBaseQueryError(error)) {
    switch (error.status) {
      case 'FETCH_ERROR':
        return "Can't reach the server. Check your internet connection and try again.";
      case 'TIMEOUT_ERROR':
        return 'The request took too long. Please try again.';
      case 'PARSING_ERROR':
        return 'The server sent an unexpected response.';
      case 'CUSTOM_ERROR':
        return error.error || fallback;
      default:
        if (hasMessage(error.data)) {
          return error.data.message;
        }
        if (typeof error.status === 'number' && error.status >= 500) {
          return 'The server is having trouble right now. Please try again later.';
        }
        return fallback;
    }
  }
  if (typeof error === 'object' && error !== null && hasMessage(error)) {
    return error.message;
  }
  return fallback;
}

export const isUnauthorized = (error: unknown): boolean =>
  isFetchBaseQueryError(error) && (error.status === 401 || error.status === 403);

export const isNetworkError = (error: unknown): boolean =>
  isFetchBaseQueryError(error) &&
  (error.status === 'FETCH_ERROR' || error.status === 'TIMEOUT_ERROR');
