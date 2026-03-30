# PromptFit API & Routes Reference

## Server Stack

- **Framework:** tRPC 11 (type-safe RPC over HTTP)
- **Backend:** Cloudflare Workers
- **Database:** Drizzle ORM
- **Caching:** Upstash Redis
- **LLM Integration:** Claude API

---

## tRPC Router Structure

**Location:** `/server/` → Root tRPC router aggregates all routers

**Base URL:** `http://localhost:8787/api/trpc/`

### System Router

**File:** `/server/_core/systemRouter.ts`

#### `system.health` — GET

Health check endpoint.

**Request:**
```tsx
const health = await trpc.system.health.query();
```

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2026-03-30T00:00:00Z"
}
```

---

### Plan Routes (Workout Management)

**File:** `/server/planRoutes.ts`

#### `plan.create` — POST

Create and cache a workout plan.

**Request:**
```tsx
const result = await trpc.plan.create.mutate({
  title: "30-Min Full Body",
  description: "Complete workout",
  steps: [
    {
      type: "work",
      exercise_id: "push_up",
      duration_sec: 30,
      sets: 3,
      set_rest_sec: 20,
      rest_after_sec: 60
    }
  ]
});
```

**Response:**
```json
{
  "id": "abc123...",
  "cached": false,
  "ttl_seconds": 2592000
}
```

**Details:**
- Validates workout against schema (Zod)
- Returns stable content-addressed ID (SHA-256 Base62)
- Same plan JSON always produces same ID
- Plans cached 30 days with sliding expiration

#### `plan.get` — GET

Retrieve a cached workout plan.

**Request:**
```tsx
const plan = await trpc.plan.get.query({ id: "abc123..." });
```

**Response:**
```json
{
  "title": "30-Min Full Body",
  "description": "Complete workout",
  "steps": [...]
}
```

**Errors:**
- `404` — Plan not found or expired

#### `plan.validate` — POST

Validate a workout plan without caching.

**Request:**
```tsx
const result = await trpc.plan.validate.mutate({
  title: "Test",
  steps: [...]
});
```

**Response:**
```json
{
  "valid": true,
  "errors": []
}
```

or

```json
{
  "valid": false,
  "errors": [
    "Step 0: exercise_id 'invalid' not in ALLOWED_EXERCISE_IDS"
  ]
}
```

---

### Auth Routes (Future)

Auth endpoints not currently implemented (stateless design).

---

## HTTP Endpoints (Worker-Level)

**Location:** `/worker/index.ts` → Cloudflare Worker handler

### POST `/api/get-plan-id`

Public endpoint to create and retrieve plan ID (browser-accessible).

**Request:**
```json
{
  "title": "15-Min Workout",
  "description": "Quick session",
  "steps": [...]
}
```

**Response:**
```json
{
  "id": "abc123..."
}
```

**Used by:** Programs page, SampleWorkoutSection (submit button)

### GET `/api/robots.txt`

Robots.txt for SEO.

### GET `/api/sitemap.xml`

Dynamic sitemap generation.

---

## Client-Side API Usage

### tRPC Setup

**File:** `/client/src/lib/trpc.ts`

```tsx
import { trpc } from '@/lib/trpc';

// In a component:
const createPlan = trpc.plan.create.useMutation();
const getPlan = trpc.plan.get.useQuery({ id: planId }, { enabled: !!planId });

// In async context:
const result = await trpc.plan.create.mutate(workoutData);
```

### Common Flows

**1. Create Workout from Preset**

```tsx
const res = await fetch('/api/get-plan-id', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(presetWorkout),
});
const { id } = await res.json();
navigate(`/play?id=${encodeURIComponent(id)}`);
```

**2. Retrieve Workout in Player**

```tsx
const searchParams = new URLSearchParams(window.location.search);
const planId = searchParams.get('id');
const { data: plan } = trpc.plan.get.useQuery(
  { id: planId },
  { enabled: !!planId }
);
```

---

## Authentication Context

**File:** `/server/_core/context.ts`

Every tRPC request includes:
```tsx
{
  userId?: string;          // Optional user ID from cookies
  sessionId: string;        // Request-scoped session ID
  requestId: string;        // Unique request ID for logging
  ipAddress: string;        // Client IP
  userAgent: string;        // Browser user agent
}
```

---

## Error Handling

**Zod Validation Errors:**

When workout plan fails validation, tRPC returns:

```json
{
  "code": "BAD_REQUEST",
  "message": "Input validation failed",
  "issues": [
    {
      "code": "invalid_enum_value",
      "options": ["push_up", "squat", "..."],
      "path": ["steps", 0, "exercise_id"],
      "message": "Invalid enum value. Expected 'push_up' | 'squat' | ..."
    }
  ]
}
```

**Not Found:**

```json
{
  "code": "NOT_FOUND",
  "message": "Plan not found or expired"
}
```

---

## Database Schema

**Location:** `/drizzle/schema.ts`

Plans are stored in Drizzle ORM (database abstraction).

Key tables:
- `workout_plans` — Cached workout plans
  - `id` (primary) — Content-addressed ID
  - `data` — JSON workout plan
  - `created_at` — Timestamp
  - `expires_at` — TTL for auto-cleanup

---

## Caching Strategy

**Redis (Upstash):** `/server/redis.ts`

Cache keys:
- `plan:{id}` — Cached workout plan (30-day TTL)
- `exercise:{id}:hero` — Exercise hero image URL (7-day TTL)

Cache invalidation:
- Manual: `.del()` method
- Automatic: TTL expiration

---

## Rate Limiting

Currently no rate limiting. Implement via:
- Cloudflare rate limiting rules
- tRPC middleware (coming)

---

## Types & Validation

**Workout Schema:** `/client/src/lib/workoutSchema.ts`

```tsx
export interface WorkoutPlan {
  title: string;
  description?: string;
  steps: WorkoutStep[];
}

export interface WorkoutStep {
  type: 'work' | 'rest';
  exercise_id: string;              // Must be in ALLOWED_EXERCISE_IDS
  duration_sec: number;             // For timed exercises
  sets?: number;                    // Default: 1
  set_rest_sec?: number;           // Default: 0
  rest_after_sec?: number;         // Default: 0
  reps?: number;                   // For rep-based exercises (planned, not used yet)
}

// 100 allowed exercise IDs
export const ALLOWED_EXERCISE_IDS = [
  'push_up', 'squat', 'plank', ...
];
```

---

## Monitoring & Logging

**Analytics:** `/client/src/lib/analytics.ts`

Tracks:
- Page views
- Workout starts
- Exercise completions
- Feedback submissions

**Integration:** Umami analytics (privacy-focused)

---

## Testing API

**Unit Tests:** `/server/**/*.test.ts`

```bash
npm test
```

**E2E Tests:** `/e2e/`

```bash
npx playwright test
```

---

## Deployment

**Build:**
```bash
npm run build
```

**Deploy to Cloudflare:**
```bash
npm run deploy
```

**Dev Server:**
```bash
pnpm build
wrangler dev
```

---

## Future Endpoints

- `/auth/login` — OAuth login
- `/user/preferences` — Save user settings
- `/user/history` — Workout history
- `/feedback` — Submit post-workout feedback

---

## External APIs

### Claude API (LLM)

**Location:** `/server/_core/llm.ts`

Used by:
- `/gpt-integration/` — System prompts for workout generation
- Not directly called from client (security: requires auth)

### Image Generation

**Location:** `/server/_core/imageGeneration.ts`

- Uses Imagen or similar for hero image generation
- Skill: `/gen-hero {id}` triggers generation

---

