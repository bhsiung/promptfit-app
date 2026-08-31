/**
 * Plan Service — content-addressed storage via SHA-256 Base62
 * Adapted for Cloudflare Workers (Web Crypto API + @upstash/redis HTTP)
 */
import { Redis } from "@upstash/redis";
// Alphabet + length live in client/src/lib/planId.ts so the minting side (here)
// and the validating side (worker/index.ts) can never drift.
import { PLAN_ID_ALPHABET as BASE62, PLAN_ID_LENGTH } from "../client/src/lib/planId";

const TTL_SECONDS = 30 * 24 * 60 * 60; // 30 days

function bufferToBase62(buf: Uint8Array): string {
  const num = Array.from(buf);

  function divideByBase62(arr: number[]): { quotient: number[]; remainder: number } {
    let rem = 0;
    const quot: number[] = [];
    for (const b of arr) {
      const cur = rem * 256 + b;
      quot.push(Math.floor(cur / 62));
      rem = cur % 62;
    }
    let start = 0;
    while (start < quot.length - 1 && quot[start] === 0) start++;
    return { quotient: quot.slice(start), remainder: rem };
  }

  const base62Digits: number[] = [];
  let current = num;
  while (current.length > 1 || current[0] !== 0) {
    const { quotient, remainder } = divideByBase62(current);
    base62Digits.unshift(remainder);
    current = quotient;
  }
  if (current[0] !== 0) base62Digits.unshift(current[0]);

  const result = base62Digits.map((d) => BASE62[d]).join("");
  return result.padStart(PLAN_ID_LENGTH, "0").slice(0, PLAN_ID_LENGTH);
}

// ─── Canonicalize ────────────────────────────────────────────────────────────
function canonicalize(value: unknown): unknown {
  if (value === null || value === undefined) return undefined;
  if (typeof value !== "object") return value;
  if (Array.isArray(value)) return value.map(canonicalize);
  const obj = value as Record<string, unknown>;
  const sorted: Record<string, unknown> = {};
  for (const key of Object.keys(obj).sort()) {
    const v = canonicalize(obj[key]);
    if (v !== undefined) sorted[key] = v;
  }
  return sorted;
}

function canonicalizeJson(plan: unknown): string {
  return JSON.stringify(canonicalize(plan));
}

// ─── Hash (Web Crypto API) ──────────────────────────────────────────────────
async function computePlanId(canonicalJson: string): Promise<string> {
  const encoded = new TextEncoder().encode(canonicalJson);
  const hashBuffer = await crypto.subtle.digest("SHA-256", encoded);
  return bufferToBase62(new Uint8Array(hashBuffer));
}

// ─── Redis helpers ──────────────────────────────────────────────────────────
function getRedis(url: string, token: string): Redis {
  return new Redis({ url, token });
}

const redisKey = (planId: string) => `plan:${planId}`;

/**
 * Store plan in Redis (SET NX for dedupe).
 * Returns planId.
 */
export async function storePlan(plan: unknown, redisUrl: string, redisToken: string): Promise<string> {
  const canonical = canonicalizeJson(plan);
  const planId = await computePlanId(canonical);
  const redis = getRedis(redisUrl, redisToken);
  const key = redisKey(planId);

  // SET NX: only write if key doesn't exist (dedupe)
  await redis.setnx(key, canonical);
  // Always refresh TTL (sliding expiration)
  await redis.expire(key, TTL_SECONDS);

  return planId;
}

/**
 * Fetch plan JSON from Redis by planId.
 * Returns null if not found / expired.
 */
export async function fetchPlan(planId: string, redisUrl: string, redisToken: string): Promise<unknown | null> {
  const redis = getRedis(redisUrl, redisToken);
  const key = redisKey(planId);
  const raw = await redis.get<string>(key);
  if (!raw) return null;

  // Refresh TTL on read (sliding expiration)
  await redis.expire(key, TTL_SECONDS);

  try {
    return typeof raw === "string" ? JSON.parse(raw) : raw;
  } catch {
    return null;
  }
}
