/**
 * Rate limit policy definitions.
 *
 * Each policy declares how it should behave when the rate limit store
 * (Upstash Redis) is unavailable:
 *
 * - 'fail-open': Allow requests without rate limiting (best-effort degradation)
 * - 'fail-closed': Reject all requests with 503 (security-sensitive)
 * - 'degrade': Use a stricter in-memory limit (reduced protection)
 */

export type StoreUnavailableBehavior = 'fail-open' | 'fail-closed' | 'degrade';

export interface RateLimitPolicy {
  /** Unique identifier for this policy */
  id: string;
  /** Human-readable description */
  description: string;
  /** Max requests allowed per window */
  limit: number;
  /** Window length in milliseconds */
  windowMs: number;
  /** How to behave when Redis store is unavailable */
  onStoreUnavailable: StoreUnavailableBehavior;
  /** Stricter limit to use when onStoreUnavailable is 'degrade' (optional) */
  degradedLimit?: number;
  /** Reasoning for the onStoreUnavailable choice (for documentation) */
  reasoning: string;
}

export const DEFAULT_POLICY: RateLimitPolicy = {
  id: 'default',
  description: 'Default rate limit policy',
  limit: 100,
  windowMs: 60_000,
  onStoreUnavailable: 'fail-open',
  reasoning: 'Default to fail-open for backwards compatibility with existing behavior',
};
