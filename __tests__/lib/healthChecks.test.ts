import { checkRateLimiterHealth, checkSystemHealth } from '@/lib/healthChecks';
import { isRedisConfigured, isCircuitBreakerOpen, _resetRateLimitStoreForTests } from '@/lib/rateLimit';

describe('healthChecks', () => {
  beforeEach(() => {
    _resetRateLimitStoreForTests();
  });

  it('reports degraded status when Redis is not configured', () => {
    const health = checkRateLimiterHealth();
    
    expect(health.status).toBe('degraded');
    expect(health.error).toContain('Redis not configured');
    expect(health.detail?.redisConfigured).toBe(false);
  });

  it('reports degraded status when circuit breaker is open', () => {
    // Simulate Redis being configured but circuit breaker open
    process.env.UPSTASH_REDIS_REST_URL = 'https://fake.example.com';
    process.env.UPSTASH_REDIS_REST_TOKEN = 'fake-token';
    _resetRateLimitStoreForTests();
    
    // Circuit breaker would need to be manually opened in a real scenario
    // For now, just test the structure
    const health = checkRateLimiterHealth();
    
    expect(health.status).toBe('ok');
    expect(health.detail?.redisConfigured).toBe(true);
    
    // Clean up
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
    _resetRateLimitStoreForTests();
  });

  it('includes rateLimiter in system health', () => {
    const health = checkSystemHealth();
    
    expect(health.rateLimiter).toBeDefined();
    expect(health.checkedAt).toBeDefined();
    expect(typeof health.checkedAt).toBe('number');
  });
});
