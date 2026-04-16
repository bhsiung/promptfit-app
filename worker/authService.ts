/**
 * Auth Service — DB-backed authentication + Redis session management
 * Users are stored in D1 (persistent). Sessions stored in Redis (ephemeral, 7-day TTL).
 */
import { Redis } from "@upstash/redis";
import { eq } from "drizzle-orm";
import {
  sessionRedisKey,
  isValidSessionToken,
  SESSION_TTL_SECONDS,
  SESSION_COOKIE,
} from "../client/src/lib/auth";
import { getDb } from "./db";
import { users } from "../drizzle/schema";
import { verifyPassword, hashPassword } from "./password";

// ─── Redis helper ──────────────────────────────────────────────────────────
function getRedis(url: string, token: string): Redis {
  return new Redis({ url, token });
}

// ─── Session data stored in Redis ──────────────────────────────────────────
type SessionData = {
  userId: string;
  email: string;
  createdAt: string;
};

/**
 * Attempt login with email + password against D1 users table.
 * Returns session token on success, null on failure.
 */
export async function login(
  email: string,
  password: string,
  db: D1Database,
  redisUrl: string,
  redisToken: string,
): Promise<string | null> {
  if (!email || !password) return null;

  const d1 = getDb(db);
  const user = await d1
    .select({ id: users.id, email: users.email, passwordHash: users.passwordHash })
    .from(users)
    .where(eq(users.email, email.toLowerCase()))
    .get();

  if (!user) return null;

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) return null;

  const token = crypto.randomUUID();
  const redis = getRedis(redisUrl, redisToken);
  const key = sessionRedisKey(token);
  const data: SessionData = {
    userId: user.id,
    email: user.email,
    createdAt: new Date().toISOString(),
  };

  await redis.set(key, JSON.stringify(data), { ex: SESSION_TTL_SECONDS });
  return token;
}

/**
 * Validate a session token. Returns true if the session exists in Redis.
 */
export async function validateSession(
  token: string,
  redisUrl: string,
  redisToken: string,
): Promise<boolean> {
  if (!isValidSessionToken(token)) return false;

  const redis = getRedis(redisUrl, redisToken);
  const key = sessionRedisKey(token);
  const exists = await redis.exists(key);
  return exists === 1;
}

/**
 * Sentinel thrown when Redis is unreachable. Callers should distinguish this
 * from "session not found" — the former is a service outage (503) and the
 * latter is a legitimate not-logged-in state (401). Conflating the two causes
 * mass "you're logged out" UX during Redis hiccups.
 */
export class SessionStoreUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SessionStoreUnavailableError";
  }
}

/**
 * Resolve session token to the underlying user record.
 * Returns { userId, email } if the session is valid, otherwise null.
 * Throws SessionStoreUnavailableError if Redis itself is unreachable.
 */
export async function getSessionUser(
  token: string,
  redisUrl: string,
  redisToken: string,
): Promise<{ userId: string; email: string } | null> {
  if (!isValidSessionToken(token)) return null;
  const redis = getRedis(redisUrl, redisToken);
  let raw: string | SessionData | null;
  try {
    raw = await redis.get<string | SessionData>(sessionRedisKey(token));
  } catch (err) {
    throw new SessionStoreUnavailableError((err as Error).message);
  }
  if (!raw) return null;
  try {
    const data: SessionData =
      typeof raw === "string" ? JSON.parse(raw) : (raw as SessionData);
    if (!data?.userId || !data?.email) return null;
    return { userId: data.userId, email: data.email };
  } catch {
    return null;
  }
}

/**
 * Destroy a session (logout).
 */
export async function destroySession(
  token: string,
  redisUrl: string,
  redisToken: string,
): Promise<void> {
  if (!isValidSessionToken(token)) return;
  const redis = getRedis(redisUrl, redisToken);
  await redis.del(sessionRedisKey(token));
}

/**
 * Build Set-Cookie header value for the session token.
 */
export function buildSessionCookie(token: string, maxAge: number = SESSION_TTL_SECONDS): string {
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age=${maxAge}`;
}

/**
 * Build Set-Cookie header to clear the session cookie.
 */
export function buildClearSessionCookie(): string {
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age=0`;
}

/**
 * Create a user in D1. Returns the user ID.
 * Used by seed scripts and admin tools.
 */
export async function createUser(
  email: string,
  password: string,
  db: D1Database,
  displayName?: string,
): Promise<string> {
  const d1 = getDb(db);
  const passwordHash = await hashPassword(password);
  const id = crypto.randomUUID();

  await d1.insert(users).values({
    id,
    email: email.toLowerCase(),
    passwordHash,
    displayName: displayName ?? null,
  });

  return id;
}
