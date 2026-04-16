/**
 * Auth — shared auth utilities (constants, session helpers)
 * Used by both client (AuthContext) and worker (auth routes).
 * Authentication is now DB-backed — no hardcoded credentials.
 */

/** Session TTL in seconds (7 days) */
export const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60;

/** Cookie name for the session token */
export const SESSION_COOKIE = 'pf_session';

/** Redis key prefix for sessions */
export const SESSION_KEY_PREFIX = 'session:';

/**
 * Build the Redis key for a session token.
 */
export function sessionRedisKey(token: string): string {
  return `${SESSION_KEY_PREFIX}${token}`;
}

/** UUID v4 format regex */
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Validate a session token format (must be UUID v4).
 */
export function isValidSessionToken(token: string): boolean {
  return UUID_RE.test(token);
}

/**
 * Parse session cookie from Cookie header string.
 * Returns the session token or null.
 */
export function parseSessionCookie(cookieHeader: string | null): string | null {
  if (!cookieHeader) return null;
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${SESSION_COOKIE}=([^;]+)`));
  return match?.[1] ?? null;
}
