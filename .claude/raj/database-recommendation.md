# Database Recommendation: Cloudflare D1

**Date:** 2026-04-08
**Status:** Recommendation (not yet implemented)

## Decision

Cloudflare D1 (SQLite at the edge) as primary persistent database. Keep Upstash Redis for ephemeral data (plan cache, auth sessions).

## Why D1

- Native CF Workers binding (no HTTP round-trip, no cold-connect overhead)
- Free tier: 5M reads/day, 100K writes/day, 5GB storage — more than enough for MVP
- Drizzle ORM first-class support (dialect: sqlite, driver: d1-http)
- Zero egress fees
- Already paying $0 for CF Workers — D1 free tier adds $0

## Alternatives Considered

| | D1 | Turso | Neon | Supabase | PlanetScale |
|---|---|---|---|---|---|
| Free tier | 5M reads/day, 100K writes/day, 5GB | 1B reads/mo, 25M writes/mo, 9GB | 100 CU-hrs/mo, 0.5GB | 500MB, pauses after 7d idle | No free tier |
| CF Workers compat | Native binding | @libsql/client/web (HTTP) | @neondatabase/serverless (HTTP) | REST API (HTTP) | HTTP driver |
| Drizzle support | Yes (sqlite dialect) | Yes (sqlite dialect) | Yes (pg dialect) | Yes (pg dialect) | Yes (mysql dialect) |
| Latency from Worker | ~0ms (same runtime) | 5-20ms (HTTP to nearest replica) | 20-50ms (HTTP to region) | 20-50ms (HTTP to region) | 20-50ms |
| Vendor lock-in | Medium (CF ecosystem) | Low (libSQL/SQLite) | Low (standard Postgres) | Low (standard Postgres) | Medium |
| Cost at scale | $0.75/M reads, $1/M writes | $4.99/mo dev plan | $19/mo Launch plan | $25/mo Pro plan | $39/mo Scaler |

## Why NOT the others

- **Turso**: Best alternative. Edge-replicated SQLite, great Drizzle support. But adds an external HTTP hop from Workers when D1 is native. Extra vendor, extra bill, extra secret to manage. Only pick Turso if we need multi-cloud or leave CF.
- **Neon**: Postgres is overkill for our data model. 0.5GB free tier is tight. HTTP driver adds latency. Good if we needed Postgres features (JSONB, full-text search, etc). We don't.
- **Supabase**: Auto-pauses on free tier after 7 days of inactivity — production-hostile. Good ecosystem but too heavy for our needs.
- **PlanetScale**: No free tier since April 2024. MySQL dialect. No compelling reason.

## Migration Path

Redis stays for what it's good at (ephemeral, TTL-based):
- `plan:{id}` — 30-day TTL cache (unchanged)
- `session:{token}` — 7-day auth sessions (unchanged)
- `chat:{sessionId}` — 7-day sliding TTL for active chats (unchanged)

D1 handles persistent data:
- User accounts + profiles
- Workout history (permanent record)
- Chat session archive (move from Redis after TTL, or dual-write)
- Subscription state

## Risks

1. **D1 is still relatively young** — fewer battle-tested production stories than Postgres. Mitigation: our data model is simple, read-heavy, no complex joins.
2. **10ms CPU limit per request** — D1 queries count against this. Mitigation: our queries are simple key lookups and inserts, well within budget.
3. **500MB per-database limit on free plan** — need to monitor. User profiles + workout history for 1000 users is ~10MB. We have runway.
4. **No point-in-time recovery on free** — Mitigation: daily backup via scheduled worker (D1 export API).
5. **SQLite dialect** — no JSONB, limited ALTER TABLE. Mitigation: our schema is straightforward relational.
