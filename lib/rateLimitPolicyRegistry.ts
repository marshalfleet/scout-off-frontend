/**
 * Central registry of rate limit policies.
 *
 * This file is Edge-safe (no Node-only imports) so it can be imported
 * by middleware.ts which runs in Edge runtime.
 *
 * Every policy MUST declare its onStoreUnavailable behavior. A unit test
 * enforces this to prevent new policies from omitting the field.
 */

import type { RateLimitPolicy } from './rateLimitPolicies';

/**
 * Edge-safe policy registry.
 *
 * This is a plain object (not a class with methods) to ensure it can be
 * imported and used in Edge runtime without pulling in Node-only modules.
 */
export const RATE_LIMIT_POLICIES: Record<string, RateLimitPolicy> = {
  // Admin API routes - sensitive, should fail closed
  'admin-api': {
    id: 'admin-api',
    description: 'Admin API endpoints (audit-log, fraud-flags, etc.)',
    limit: 30,
    windowMs: 60_000,
    onStoreUnavailable: 'fail-closed',
    reasoning: 'Admin operations are security-sensitive; without shared rate limiting, the effective limit is multiplied by instance count, creating a significant abuse vector',
  },
  'admin-api-reconcile': {
    id: 'admin-api-reconcile',
    description: 'Admin audit log reconciliation (expensive operation)',
    limit: 3,
    windowMs: 5 * 60_000,
    onStoreUnavailable: 'fail-closed',
    reasoning: 'Reconciliation is expensive and sensitive; fail-closed to prevent abuse when Redis is unavailable',
  },
  'admin-api-fraud-flags': {
    id: 'admin-api-fraud-flags',
    description: 'Admin fraud flags evaluation',
    limit: 3,
    windowMs: 5 * 60_000,
    onStoreUnavailable: 'fail-closed',
    reasoning: 'Fraud evaluation is sensitive; fail-closed to prevent abuse when Redis is unavailable',
  },

  // Player search - public, can degrade
  'players-search': {
    id: 'players-search',
    description: 'Player search API',
    limit: 30,
    windowMs: 60_000,
    onStoreUnavailable: 'degrade',
    degradedLimit: 5,
    reasoning: 'Search is public-facing; degrade to a very low per-instance limit to provide some protection without blocking legitimate users',
  },

  // IPFS upload - sensitive, should fail closed
  'ipfs-upload': {
    id: 'ipfs-upload',
    description: 'IPFS file upload',
    limit: 10,
    windowMs: 60_000,
    onStoreUnavailable: 'fail-closed',
    reasoning: 'File uploads are resource-intensive and can be abused for storage attacks; fail-closed when Redis is unavailable',
  },

  // SEP-10 challenge issuance - sensitive, should fail closed
  'sep10-challenge': {
    id: 'sep10-challenge',
    description: 'SEP-10 challenge issuance',
    limit: 10,
    windowMs: 60_000,
    onStoreUnavailable: 'fail-closed',
    reasoning: 'Authentication challenges are security-critical; fail-closed to prevent abuse when Redis is unavailable',
  },

  // Contact detail reads - public, can degrade
  'contact-read': {
    id: 'contact-read',
    description: 'Contact detail reads',
    limit: 50,
    windowMs: 60_000,
    onStoreUnavailable: 'degrade',
    degradedLimit: 10,
    reasoning: 'Contact reads are public-facing; degrade to a lower per-instance limit to provide basic protection',
  },
};

/**
 * Get a policy by ID. Returns undefined if not found.
 */
export function getRateLimitPolicy(id: string): RateLimitPolicy | undefined {
  return RATE_LIMIT_POLICIES[id];
}

/**
 * Get all policies.
 */
export function getAllRateLimitPolicies(): RateLimitPolicy[] {
  return Object.values(RATE_LIMIT_POLICIES);
}
