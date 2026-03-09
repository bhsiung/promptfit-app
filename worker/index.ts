import { Hono } from "hono";
import { cors } from "hono/cors";
import { validateWorkoutPlan } from "../client/src/lib/workoutSchema";
import { storePlan, fetchPlan } from "./planService";

type Bindings = {
  REDIS_URL: string;
  REDIS_TOKEN: string;
  ASSETS: Fetcher;
};

const app = new Hono<{ Bindings: Bindings }>();

app.use("/api/*", cors());

// ── POST /api/get-plan-id ────────────────────────────────────────────────────
app.post("/api/get-plan-id", async (c) => {
  const requestId = crypto.randomUUID();
  try {
    const body = await c.req.json();

    // Payload size check (64KB)
    const payload = JSON.stringify(body);
    if (new TextEncoder().encode(payload).length > 64 * 1024) {
      return c.json({ error: "Payload too large", max_bytes: 65536 }, 413);
    }

    // Schema validation
    const result = validateWorkoutPlan(body);
    if (!result.valid) {
      return c.json({ error: "Validation failed", details: result.errors }, 422);
    }

    // Store
    const planId = await storePlan(body, c.env.REDIS_URL, c.env.REDIS_TOKEN);

    // Build play URL
    const origin = c.req.header("origin");
    const host = c.req.header("x-forwarded-host") || c.req.header("host") || "";
    const proto = c.req.header("x-forwarded-proto") || "https";
    let baseUrl: string;
    if (origin?.startsWith("http")) {
      baseUrl = origin.replace(/\/$/, "");
    } else if (host && !host.startsWith("localhost") && !host.startsWith("127.")) {
      baseUrl = `${proto}://${host}`;
    } else {
      baseUrl = "http://localhost:3000";
    }

    const playUrl = `${baseUrl}/play?id=${planId}`;

    return c.json({ id: planId, play_url: playUrl }, 201, {
      "X-Plan-Id": planId,
      "Access-Control-Expose-Headers": "X-Plan-Id",
    });
  } catch (err) {
    console.error(`[${requestId}] plan_create_error:`, err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// ── GET /api/get-plan/:id ────────────────────────────────────────────────────
app.get("/api/get-plan/:id", async (c) => {
  const { id } = c.req.param();
  try {
    const plan = await fetchPlan(id, c.env.REDIS_URL, c.env.REDIS_TOKEN);

    if (!plan) {
      return c.json({ error: "Plan not found or expired" }, 404);
    }

    return c.json(plan, 200, {
      "Cache-Control": "no-store, no-cache, must-revalidate",
      Pragma: "no-cache",
      Expires: "0",
    });
  } catch (err) {
    console.error(`plan_fetch_error [${id}]:`, err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Health check
app.get("/api/health", (c) => c.json({ status: "ok" }));

// SPA fallback — serve index.html for all non-API, non-asset routes
app.get("*", async (c) => {
  // Let assets (.js, .css, .png, etc.) pass through to static serving
  const url = new URL(c.req.url);
  if (url.pathname.startsWith("/assets/") || url.pathname.includes(".")) {
    return c.env.ASSETS.fetch(c.req.raw);
  }
  // For SPA routes, serve index.html via ASSETS binding (avoid self-fetch loop)
  const indexUrl = new URL("/index.html", c.req.url);
  return c.env.ASSETS.fetch(indexUrl.toString());
});

export default app;
