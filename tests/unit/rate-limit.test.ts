import { beforeEach, describe, expect, it } from 'vitest';
import { checkRateLimit, resetRateLimitStore } from '@/lib/rate-limit';

describe('Sliding-window rate limiter', () => {
  beforeEach(() => resetRateLimitStore());

  it('permits requests under the limit and blocks excess requests', () => {
    const first = checkRateLimit('ip:1', 2, 60_000);
    const second = checkRateLimit('ip:1', 2, 60_000);
    const third = checkRateLimit('ip:1', 2, 60_000);

    expect(first.allowed).toBe(true);
    expect(second.allowed).toBe(true);
    expect(third.allowed).toBe(false);
    expect(third.remaining).toBe(0);
  });
});
