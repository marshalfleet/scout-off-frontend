import { RATE_LIMIT_POLICIES, getAllRateLimitPolicies } from '@/lib/rateLimitPolicies';

describe('rateLimitPolicies', () => {
  it('every policy declares onStoreUnavailable behavior', () => {
    const policies = getAllRateLimitPolicies();
    
    for (const policy of policies) {
      expect(policy.onStoreUnavailable).toBeDefined();
      expect(['fail-open', 'fail-closed', 'degrade']).toContain(policy.onStoreUnavailable);
    }
  });

  it('every policy has a reasoning field documented', () => {
    const policies = getAllRateLimitPolicies();
    
    for (const policy of policies) {
      expect(policy.reasoning).toBeDefined();
      expect(policy.reasoning.length).toBeGreaterThan(0);
    }
  });

  it('policies with degrade behavior have degradedLimit defined', () => {
    const policies = getAllRateLimitPolicies();
    const degradePolicies = policies.filter(p => p.onStoreUnavailable === 'degrade');
    
    for (const policy of degradePolicies) {
      expect(policy.degradedLimit).toBeDefined();
      expect(policy.degradedLimit).toBeGreaterThan(0);
      expect(policy.degradedLimit).toBeLessThan(policy.limit);
    }
  });

  it('has policies for all expected routes', () => {
    const expectedIds = [
      'admin-api',
      'admin-api-reconcile',
      'admin-api-fraud-flags',
      'players-search',
      'ipfs-upload',
      'sep10-challenge',
      'contact-read',
    ];
    
    for (const id of expectedIds) {
      expect(RATE_LIMIT_POLICIES[id]).toBeDefined();
    }
  });
});
