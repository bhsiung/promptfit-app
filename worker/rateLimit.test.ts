import { describe, it, expect, vi, afterEach } from 'vitest';
import { createRateLimiter, RATE_LIMIT_WINDOW_MS } from './rateLimit';

describe('createRateLimiter', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('allows requests up to the max', () => {
    const isLimited = createRateLimiter(3);

    expect(isLimited('1.2.3.4')).toBe(false); // 1st
    expect(isLimited('1.2.3.4')).toBe(false); // 2nd
    expect(isLimited('1.2.3.4')).toBe(false); // 3rd — at limit, still allowed
  });

  it('blocks requests over the max', () => {
    const isLimited = createRateLimiter(3);

    isLimited('1.2.3.4'); // 1
    isLimited('1.2.3.4'); // 2
    isLimited('1.2.3.4'); // 3

    expect(isLimited('1.2.3.4')).toBe(true); // 4th — blocked
    expect(isLimited('1.2.3.4')).toBe(true); // 5th — still blocked
  });

  it('tracks keys independently', () => {
    const isLimited = createRateLimiter(2);

    expect(isLimited('1.1.1.1')).toBe(false);
    expect(isLimited('1.1.1.1')).toBe(false);
    expect(isLimited('1.1.1.1')).toBe(true); // blocked

    // Different key is still allowed
    expect(isLimited('2.2.2.2')).toBe(false);
    expect(isLimited('2.2.2.2')).toBe(false);
  });

  it('resets after the window expires', () => {
    vi.useFakeTimers();

    const windowMs = 5000;
    const isLimited = createRateLimiter(2, windowMs);

    isLimited('1.2.3.4'); // 1
    isLimited('1.2.3.4'); // 2
    expect(isLimited('1.2.3.4')).toBe(true); // blocked

    // Advance past the window
    vi.advanceTimersByTime(windowMs + 1);

    expect(isLimited('1.2.3.4')).toBe(false); // reset — allowed again

    vi.useRealTimers();
  });

  it('garbage-collects stale entries', () => {
    vi.useFakeTimers();

    const windowMs = 1000;
    const isLimited = createRateLimiter(1, windowMs);

    // Fill up > 100 entries to trigger GC
    for (let i = 0; i < 110; i++) {
      isLimited(`ip-${i}`);
    }

    // Advance past window so all are stale
    vi.advanceTimersByTime(windowMs + 1);

    // Next call with a new key triggers GC; should not throw
    expect(isLimited('new-ip')).toBe(false);

    vi.useRealTimers();
  });

  it('exports the default window constant as 1 hour', () => {
    expect(RATE_LIMIT_WINDOW_MS).toBe(60 * 60 * 1000);
  });
});

describe('login rate limiter (5 attempts/hr)', () => {
  it('allows 5 login attempts then blocks', () => {
    const isLoginLimited = createRateLimiter(5);

    for (let i = 0; i < 5; i++) {
      expect(isLoginLimited('attacker-ip')).toBe(false);
    }

    // 6th attempt — blocked
    expect(isLoginLimited('attacker-ip')).toBe(true);
  });
});
