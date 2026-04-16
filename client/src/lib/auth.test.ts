import { describe, it, expect } from 'vitest';
import {
  sessionRedisKey,
  isValidSessionToken,
  parseSessionCookie,
  SESSION_COOKIE,
  SESSION_TTL_SECONDS,
  SESSION_KEY_PREFIX,
} from './auth';

describe('sessionRedisKey', () => {
  it('prefixes token with session:', () => {
    const token = '550e8400-e29b-41d4-a716-446655440000';
    expect(sessionRedisKey(token)).toBe(`session:${token}`);
  });

  it('uses the correct prefix constant', () => {
    expect(SESSION_KEY_PREFIX).toBe('session:');
  });
});

describe('isValidSessionToken', () => {
  it('accepts valid UUID v4', () => {
    expect(isValidSessionToken('550e8400-e29b-41d4-a716-446655440000')).toBe(true);
  });

  it('accepts uppercase UUID', () => {
    expect(isValidSessionToken('550E8400-E29B-41D4-A716-446655440000')).toBe(true);
  });

  it('rejects non-UUID strings', () => {
    expect(isValidSessionToken('not-a-uuid')).toBe(false);
    expect(isValidSessionToken('')).toBe(false);
    expect(isValidSessionToken('550e8400-e29b-41d4-a716')).toBe(false);
  });
});

describe('parseSessionCookie', () => {
  it('extracts session token from cookie header', () => {
    const token = '550e8400-e29b-41d4-a716-446655440000';
    const cookie = `${SESSION_COOKIE}=${token}`;
    expect(parseSessionCookie(cookie)).toBe(token);
  });

  it('extracts from multi-cookie header', () => {
    const token = '550e8400-e29b-41d4-a716-446655440000';
    const cookie = `other=abc; ${SESSION_COOKIE}=${token}; another=xyz`;
    expect(parseSessionCookie(cookie)).toBe(token);
  });

  it('returns null for missing cookie', () => {
    expect(parseSessionCookie('other=abc')).toBeNull();
  });

  it('returns null for null header', () => {
    expect(parseSessionCookie(null)).toBeNull();
  });
});

describe('constants', () => {
  it('SESSION_TTL_SECONDS is 7 days', () => {
    expect(SESSION_TTL_SECONDS).toBe(7 * 24 * 60 * 60);
  });

  it('SESSION_COOKIE name is pf_session', () => {
    expect(SESSION_COOKIE).toBe('pf_session');
  });
});
