/**
 * Stable error codes for API responses.
 *
 * These codes are machine-readable identifiers that clients can use to
 * programmatically handle specific error conditions without relying on
 * error message text, which may change or be translated.
 */

export const API_ERROR_CODES = {
  RATE_LIMIT_STORE_UNAVAILABLE: 'RATE_LIMIT_STORE_UNAVAILABLE',
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
} as const;

export type ApiErrorCode = (typeof API_ERROR_CODES)[keyof typeof API_ERROR_CODES];
