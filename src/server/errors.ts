import { formatFriendlyError } from './aiHelpers.ts';

/**
 * Single structured error type used across server API handlers for consistent
 * HTTP status codes and user-safe plain-language error messages.
 */
export class ApiError extends Error {
  readonly statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
  }
}

/**
 * Normalizes any thrown server error into a safe ApiError ready for JSON responses.
 */
export function toApiError(err: unknown): ApiError {
  if (err instanceof ApiError) {
    return err;
  }
  const { status, message } = formatFriendlyError(err);
  return new ApiError(status, message);
}
