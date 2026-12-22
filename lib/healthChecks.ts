/**
 * Health check utilities for monitoring system components.
 *
 * This file provides functions to check the health of various subsystems,
 * including the rate limiter's Redis store and circuit breaker state.
 */

import { isRedisConfigured, isCircuitBreakerOpen } from './rateLimit';

export type HealthStatus = 'ok' | 'degraded' | 'unreachable';

export interface ComponentHealth {
  status: HealthStatus;
  detail?: Record<string, unknown>;
  error?: string;
}

export interface SystemHealth {
  rateLimiter: ComponentHealth;
  checkedAt: number;
}

/**
 * Check the health of the rate limiter subsystem.
 */
export function checkRateLimiterHealth(): ComponentHealth {
  const redisConfigured = isRedisConfigured();
  const circuitBreakerOpen = isCircuitBreakerOpen();

  if (!redisConfigured) {
    return {
      status: 'degraded',
      error: 'Redis not configured - using in-memory fallback (not globally authoritative)',
      detail: {
        redisConfigured: false,
        circuitBreakerOpen: false,
      },
    };
  }

  if (circuitBreakerOpen) {
    return {
      status: 'degraded',
      error: 'Redis circuit breaker is open - using in-memory fallback',
      detail: {
        redisConfigured: true,
        circuitBreakerOpen: true,
      },
    };
  }

  return {
    status: 'ok',
    detail: {
      redisConfigured: true,
      circuitBreakerOpen: false,
    },
  };
}

/**
 * Check overall system health.
 */
export function checkSystemHealth(): SystemHealth {
  return {
    rateLimiter: checkRateLimiterHealth(),
    checkedAt: Date.now(),
  };
}
