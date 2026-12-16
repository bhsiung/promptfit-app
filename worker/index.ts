import { Hono } from "hono";
import { cors } from "hono/cors";
import { validateWorkoutPlan } from "../client/src/lib/workoutSchema";
import { validateFeedback, FEEDBACK_SOURCES, type FeedbackPayload } from "../client/src/lib/feedback";
import { storePlan, fetchPlan } from "./planService";
import { isValidPlanIdShape } from "../client/src/lib/planId";
import { sendMessage, getSession, initiateChat, type InitiateTrigger } from "./chatService";
import { login, validateSession, destroySession, buildSessionCookie, buildClearSessionCookie, getSessionUser, SessionStoreUnavailableError } from "./authService";
import { parseSessionCookie } from "../client/src/lib/auth";
import { getMetaForRoute } from "../client/src/lib/meta";
import { renderMetaTagsHtml } from "../client/src/lib/renderMetaTags";
import { render } from "../dist/server/entry-server.js";
import {
  extractLangFromPath,
  detectLangFromHeader,
  SUPPORTED_LANGUAGES,
  type SupportedLanguage,
} from "../client/src/lib/i18n";

import { createLogger } from './logger';
import { handleMcpRequest } from './mcp';

type Bindings = {
  REDIS_URL: string;
  REDIS_TOKEN: string;
  GITHUB_PAT?: string;
  LOGFLARE_SOURCE_ID?: string;
  LOGFLARE_API_KEY?: string;
  GOOGLE_API_KEY?: string;
  ASSETS: Fetcher;
  DB: D1Database;
};

// ── In-memory rate limiters ──────────────────────────────────────────────────
import { createRateLimiter } from './rateLimit';

const isRateLimited = createRateLimiter(10);            // feedback: 10/hr
const isChatRateLimited = createRateLimiter(30);        // chat user-message: 30/hr
const isChatInitiateRateLimited = createRateLimiter(10); // chat app-initiated: 10/hr — lower cap because PDP fires on mount + post-workout, and we don't want re-mount loops to eat the user-message budget
const isLoginRateLimited = createRateLimiter(5);         // auth login: 5/hr — brute-force protection (#84)

const GITHUB_REPO = "bhsiung/promptfit-app";

const app = new Hono<{ Bindings: Bindings & { _logger?: ReturnType<typeof createLogger> } }>();

// ── Logger middleware — creates per-request logger, flushes on completion ────
app.use('*', async (c, next) => {
  const log = createLogger(c.env, {
    url: c.req.url,
    method: c.req.method,
    ip: c.req.header('cf-connecting-ip') ?? 'unknown',
    userAgent: c.req.header('user-agent')?.slice(0, 100),
  });
  c.set('_logger' as any, log);
  await next();
  // Flush logs after response (non-blocking)
  c.executionCtx?.waitUntil(log.flush());
});

app.use("/api/*", cors());
app.use("/mcp", cors());

// ── ALL /mcp — Stateless MCP Streamable HTTP endpoint ────────────────────────
app.all("/mcp", (c) => {
  const host = c.req.header("x-forwarded-host") || c.req.header("host") || "";
  const proto = c.req.header("x-forwarded-proto") || "https";
  const baseUrl =
    host && !host.startsWith("localhost") && !host.startsWith("127.")
      ? `${proto}://${host}`
      : "https://promptfit.coach";
  return handleMcpRequest(c.req.raw, c.env, baseUrl);
});

// ── POST /api/get-plan-id ────────────────────────────────────────────────────
app.post("/api/get-plan-id", async (c) => {
  const log = c.get('_logger' as any) as ReturnType<typeof createLogger> | undefined;
  const requestId = crypto.randomUUID();
  let body: unknown;
  try {
    body = await c.req.json();

    // Payload size check (64KB)
    const payload = JSON.stringify(body);
    if (new TextEncoder().encode(payload).length > 64 * 1024) {
      log?.warn('plan_payload_too_large', { requestId, bytes: new TextEncoder().encode(payload).length });
      return c.json({ error: "Payload too large", max_bytes: 65536 }, 413);
    }

    // Schema validation
    const result = validateWorkoutPlan(body);
    if (!result.valid) {
      log?.warn('plan_validation_failed', { requestId, errors: result.errors });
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

    // New canonical URL is /train?id=. Legacy /play?id= is kept as a 301
    // redirect at the edge so old GPT Store action callbacks still resolve.
    const playUrl = `${baseUrl}/train?id=${planId}`;
    log?.info('plan_created', { requestId, planId, exerciseCount: (body as any)?.steps?.length });

    return c.json({ id: planId, play_url: playUrl }, 201, {
      "X-Plan-Id": planId,
      "Access-Control-Expose-Headers": "X-Plan-Id",
    });
  } catch (err) {
    log?.error('plan_create_error', { requestId, error: (err as Error).message });
    return c.json({ error: "Internal server error" }, 500);
  }
});

// ── POST /api/tts-alert — Client-side TTS session summary (#83: reduced from per-clip to per-session)
app.post("/api/tts-alert", async (c) => {
  const log = c.get('_logger' as any) as ReturnType<typeof createLogger> | undefined;
  try {
    const { alerts } = await c.req.json();
    if (Array.isArray(alerts)) {
      for (const alert of alerts) {
        // Only log session summaries with actual conflicts (cancel or error count > 0)
        if (alert.type === 'session_summary' && (alert.cancelCount > 0 || alert.errorCount > 0)) {
          log?.warn('tts_conflict', {
            type: 'session_summary',
            cancelCount: alert.cancelCount,
            errorCount: alert.errorCount,
            totalEvents: alert.totalEvents,
            lang: alert.lang,
            clientTimestamp: alert.timestamp,
          });
        }
      }
    }
    return c.json({ ok: true });
  } catch {
    return c.json({ ok: true }); // never fail on alert ingestion
  }
});

// ── GET /api/get-plan/:id ────────────────────────────────────────────────────
// Two distinct 404s, because they have different causes and different advice:
//
//   reason: "malformed_id" — the id can't be one we minted (not 22 Base62 chars),
//     so no plan by that name has ever existed. Seen in the wild when a GPT coach
//     hands the user a play link WITHOUT having called createWorkoutPlan first and
//     invents the id. Telling that user to "regenerate an expired workout" sends
//     them debugging a backend that is perfectly healthy.
//   reason: "not_found" — well-formed, so it plausibly existed and has aged out of
//     Redis (30-day TTL) or been evicted. Regenerating IS the right advice.
//
// The status stays 404 for BOTH. A malformed path param is arguably a 400, but
// (a) the only consumer, pages/Train.tsx, branches on `res.status === 404` and any
// user still holding a cached JS bundle would fall into its generic "Server error
// (400)" screen — strictly worse copy than today; (b) 404 is not a lie: the
// resource named by the path does not exist. The discriminator goes in the body,
// where adding it is backwards-compatible.
app.get("/api/get-plan/:id", async (c) => {
  const log = c.get('_logger' as any) as ReturnType<typeof createLogger> | undefined;
  const requestId = crypto.randomUUID();
  const { id } = c.req.param();

  // Shape check first — it short-circuits before Redis, so a flood of fabricated
  // links costs zero Upstash calls. It is NOT free: each one is a LogFlare ingest
  // event on a public unauthenticated route. Watch the volume.
  if (!isValidPlanIdShape(id)) {
    // warn, not error: nothing is broken server-side. Named so it does NOT end in
    // `_error` — tools/health-check.py treats that suffix as a 5xx.
    log?.warn('plan_id_malformed', {
      requestId,
      // Kept short for readability. This is not a containment boundary: the
      // logger already ships the full untruncated `url` in requestMeta.
      planId: id.slice(0, 64),
      idLength: id.length,
    });
    return c.json(
      { error: "This link was not created by PromptFit", reason: "malformed_id" },
      404
    );
  }

  try {
    const plan = await fetchPlan(id, c.env.REDIS_URL, c.env.REDIS_TOKEN);

    if (!plan) {
      // info, not warn: a 30-day TTL expiring is the system working as designed.
      // Logged purely so we can count how often a coach hands out a dead link.
      log?.info('plan_not_found', { requestId, planId: id });
      return c.json({ error: "Plan not found or expired", reason: "not_found" }, 404);
    }

    return c.json(plan, 200, {
      "Cache-Control": "no-store, no-cache, must-revalidate",
      Pragma: "no-cache",
      Expires: "0",
    });
  } catch (err) {
    // Was console.error only, so a genuine Redis outage on the app's main entry
    // path never reached LogFlare. The `_error` suffix puts it in health-check.py's
    // 5xx bucket, which is exactly where a Redis failure belongs.
    log?.error('plan_fetch_error', { requestId, planId: id, error: (err as Error).message });
    return c.json({ error: "Internal server error" }, 500);
  }
});

// ── POST /api/feedback ────────────────────────────────────────────────────────
app.post("/api/feedback", async (c) => {
  const ip = c.req.header("cf-connecting-ip") || c.req.header("x-forwarded-for") || "unknown";

  if (isRateLimited(ip)) {
    return c.json({ error: "Rate limit exceeded. Max 10 requests per hour." }, 429);
  }

  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON body" }, 400);
  }

  const validation = validateFeedback(body);
  if (!validation.valid) {
    return c.json({ error: "Validation failed", details: validation.errors }, 422);
  }

  const payload = body as FeedbackPayload;
  const githubPat = c.env.GITHUB_PAT;

  if (!githubPat) {
    console.warn("[feedback] GITHUB_PAT secret is not configured — cannot create GitHub issue");
    return c.json(
      { error: "Feedback service is not configured. Please set the GITHUB_PAT secret." },
      500
    );
  }

  // Build GitHub issue
  const titleMessage = payload.message.length > 60
    ? payload.message.slice(0, 60) + "..."
    : payload.message;
  const title = `[Feedback/${payload.category}] ${titleMessage}`;

  const sourceLabel = payload.source === "gpt" ? "from-gpt" : "from-site";
  const bodyParts = [
    `**Category:** ${payload.category}`,
    `**Source:** ${payload.source}`,
    "",
    "## Message",
    payload.message,
  ];
  if (payload.context) {
    bodyParts.push("", "## Context", payload.context);
  }
  bodyParts.push("", `---`, `_Submitted via ${payload.source === "gpt" ? "GPT Action" : "site feedback form"}_`);

  try {
    const res = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/issues`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${githubPat}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
        "User-Agent": "PromptFit-Worker",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      body: JSON.stringify({
        title,
        body: bodyParts.join("\n"),
        labels: ["feedback", sourceLabel],
      }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error(`[feedback] GitHub API error (${res.status}):`, errorText);
      return c.json({ error: "Failed to create feedback issue" }, 502);
    }

    const issue = (await res.json()) as { html_url: string };
    return c.json({ success: true, issueUrl: issue.html_url }, 201);
  } catch (err) {
    console.error("[feedback] GitHub API request failed:", err);
    return c.json({ error: "Failed to create feedback issue" }, 502);
  }
});

// ── POST /api/client-error — Universal client-side JS error logging ──────────
app.post("/api/client-error", async (c) => {
  const log = c.get('_logger' as any) as ReturnType<typeof createLogger> | undefined;
  try {
    const body = await c.req.json() as {
      message?: string;
      stack?: string;
      source?: string;
      url?: string;
      userAgent?: string;
    };
    log?.error('client_js_error', {
      message: body.message?.slice(0, 500),
      stack: body.stack?.slice(0, 2000),
      source: body.source,
      pageUrl: body.url,
    });
    return c.json({ ok: true });
  } catch {
    return c.json({ ok: true }); // never fail on error ingestion
  }
});

// Health check
app.get("/api/health", (c) => c.json({ status: "ok" }));

// ── POST /api/auth/login ────────────────────────────────────────────────────
app.post("/api/auth/login", async (c) => {
  const log = c.get('_logger' as any) as ReturnType<typeof createLogger> | undefined;
  const ip = c.req.header("cf-connecting-ip") || c.req.header("x-forwarded-for") || "unknown";

  // Brute-force protection: 5 attempts/hr per IP (#84)
  // Skip for localhost — e2e tests run many logins from ::1
  if (ip !== '::1' && ip !== '127.0.0.1' && isLoginRateLimited(ip)) {
    log?.warn('auth_login_rate_limited', { ip });
    return c.json({ error: "Too many login attempts. Please try again later." }, 429);
  }

  let body: { email?: string; password?: string };
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON body" }, 400);
  }

  const email = body.email?.trim();
  const password = body.password;

  if (!email || !password) {
    return c.json({ error: "Email and password are required" }, 400);
  }

  const token = await login(email, password, c.env.DB, c.env.REDIS_URL, c.env.REDIS_TOKEN);
  if (!token) {
    log?.warn('auth_login_failed', { email, ip });
    return c.json({ error: "Invalid email or password. Please check your credentials and try again." }, 401);
  }

  log?.info('auth_login_success', { email });
  return new Response(JSON.stringify({ authenticated: true }), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Set-Cookie": buildSessionCookie(token),
    },
  });
});

// ── POST /api/auth/logout ───────────────────────────────────────────────────
app.post("/api/auth/logout", async (c) => {
  const cookieHeader = c.req.header("cookie");
  const token = parseSessionCookie(cookieHeader ?? null);

  if (token) {
    await destroySession(token, c.env.REDIS_URL, c.env.REDIS_TOKEN);
  }

  return new Response(JSON.stringify({ authenticated: false }), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Set-Cookie": buildClearSessionCookie(),
    },
  });
});

// ── GET /api/auth/me ────────────────────────────────────────────────────────
app.get("/api/auth/me", async (c) => {
  const cookieHeader = c.req.header("cookie");
  const token = parseSessionCookie(cookieHeader ?? null);

  if (!token) {
    return c.json({ authenticated: false });
  }

  const valid = await validateSession(token, c.env.REDIS_URL, c.env.REDIS_TOKEN);
  return c.json({ authenticated: valid });
});

// ── POST /api/chat — Send a message to the embedded coach ───────────────────
app.post("/api/chat", async (c) => {
  // Auth gate: require valid session + resolve userId
  const chatCookie = c.req.header("cookie");
  const chatToken = parseSessionCookie(chatCookie ?? null);
  let sessionUser: { userId: string; email: string } | null = null;
  try {
    sessionUser = chatToken
      ? await getSessionUser(chatToken, c.env.REDIS_URL, c.env.REDIS_TOKEN)
      : null;
  } catch (err) {
    if (err instanceof SessionStoreUnavailableError) {
      return c.json({ error: "Session store temporarily unavailable, please retry" }, 503);
    }
    throw err;
  }
  if (!sessionUser) {
    return c.json({ error: "Authentication required" }, 401);
  }

  const log = c.get('_logger' as any) as ReturnType<typeof createLogger> | undefined;
  const ip = c.req.header("cf-connecting-ip") || c.req.header("x-forwarded-for") || "unknown";

  if (isChatRateLimited(ip)) {
    return c.json({ error: "Rate limit exceeded. Max 30 messages per hour." }, 429);
  }

  if (!c.env.GOOGLE_API_KEY) {
    log?.warn('chat_no_api_key');
    return c.json({ error: "Chat service is not configured. GOOGLE_API_KEY is missing." }, 503);
  }

  let body: { sessionId?: string; message?: string; locale?: string };
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON body" }, 400);
  }

  const message = body.message?.trim();
  if (!message) {
    return c.json({ error: "Message is required" }, 400);
  }
  if (message.length > 2000) {
    return c.json({ error: "Message too long (max 2000 characters)" }, 400);
  }

  const sessionId = body.sessionId || null;
  if (sessionId && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(sessionId)) {
    return c.json({ error: "Invalid session ID format" }, 400);
  }

  const locale = ["en", "ja", "zh-TW", "zh-CN"].includes(body.locale ?? "")
    ? body.locale
    : undefined;

  try {
    const reqOrigin = c.req.header("origin") || `${c.req.header("x-forwarded-proto") || "https"}://${c.req.header("host") || "promptfit.coach"}`;
    const result = await sendMessage({
      sessionId,
      userMessage: message,
      userId: sessionUser.userId,
      db: c.env.DB,
      redisUrl: c.env.REDIS_URL,
      redisToken: c.env.REDIS_TOKEN,
      googleApiKey: c.env.GOOGLE_API_KEY,
      origin: reqOrigin.replace(/\/$/, ""),
      locale,
    });
    log?.info('chat_message', { sessionId: result.sessionId, messageLength: message.length });
    return c.json(result);
  } catch (err) {
    log?.error('chat_error', { error: (err as Error).message, sessionId: sessionId || undefined });
    return c.json({ error: "Sorry, I'm having trouble connecting right now. Please try again in a moment." }, 502);
  }
});

// ── POST /api/chat/initiate — Coach-initiated opening (PDP trigger) ──────────
// The user has NOT typed anything. The app is telling the coach: "someone just
// opened the coach" (first_open / returning_open) or "someone just finished a
// workout" (post_workout). The backend builds a stage-direction PDP, Gemini
// absorbs it, and returns a natural opening message.
app.post("/api/chat/initiate", async (c) => {
  const cookie = c.req.header("cookie");
  const token = parseSessionCookie(cookie ?? null);
  let sessionUser: { userId: string; email: string } | null = null;
  try {
    sessionUser = token
      ? await getSessionUser(token, c.env.REDIS_URL, c.env.REDIS_TOKEN)
      : null;
  } catch (err) {
    if (err instanceof SessionStoreUnavailableError) {
      return c.json({ error: "Session store temporarily unavailable, please retry" }, 503);
    }
    throw err;
  }
  if (!sessionUser) {
    return c.json({ error: "Authentication required" }, 401);
  }

  const log = c.get('_logger' as any) as ReturnType<typeof createLogger> | undefined;
  const ip = c.req.header("cf-connecting-ip") || c.req.header("x-forwarded-for") || "unknown";
  if (isChatInitiateRateLimited(ip)) {
    return c.json({ error: "Rate limit exceeded. Too many coach-open requests." }, 429);
  }

  if (!c.env.GOOGLE_API_KEY) {
    log?.warn('chat_no_api_key');
    return c.json({ error: "Chat service is not configured. GOOGLE_API_KEY is missing." }, 503);
  }

  let body: {
    sessionId?: string;
    trigger?: InitiateTrigger;
    timezone?: string;
    localIsoTime?: string;
    justCompleted?: { title: string; durationMin: number; exerciseCount: number; kcal?: number };
    locale?: string;
  };
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON body" }, 400);
  }

  const trigger = body.trigger;
  if (trigger !== "first_open" && trigger !== "returning_open" && trigger !== "post_workout") {
    return c.json({ error: "Invalid trigger" }, 400);
  }

  const timezone = body.timezone || "UTC";
  const localIsoTime = body.localIsoTime || new Date().toISOString().slice(0, 16);
  // Reject garbage time input up front — otherwise formatLocalTimeLabel
  // silently falls back to "Unknown time (tz)" and the coach literally says
  // "Current time: Unknown time..." in its greeting.
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(localIsoTime)) {
    return c.json({ error: "Invalid localIsoTime format (expect YYYY-MM-DDTHH:mm)" }, 400);
  }

  const sessionId = body.sessionId || null;
  if (sessionId && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(sessionId)) {
    return c.json({ error: "Invalid session ID format" }, 400);
  }

  const initiateLocale = ["en", "ja", "zh-TW", "zh-CN"].includes(body.locale ?? "")
    ? body.locale
    : undefined;

  try {
    const reqOrigin = c.req.header("origin") || `${c.req.header("x-forwarded-proto") || "https"}://${c.req.header("host") || "promptfit.coach"}`;
    const result = await initiateChat({
      sessionId,
      userId: sessionUser.userId,
      db: c.env.DB,
      redisUrl: c.env.REDIS_URL,
      redisToken: c.env.REDIS_TOKEN,
      googleApiKey: c.env.GOOGLE_API_KEY,
      origin: reqOrigin.replace(/\/$/, ""),
      timezone,
      localIsoTime,
      trigger,
      justCompleted: body.justCompleted ?? null,
      locale: initiateLocale,
    });
    log?.info('chat_initiate', { sessionId: result.sessionId, trigger });
    return c.json(result);
  } catch (err) {
    log?.error('chat_initiate_error', { error: (err as Error).message });
    return c.json({ error: "Sorry, the coach is having trouble right now. Please try again." }, 502);
  }
});

// ── GET /api/chat/:sessionId — Restore conversation history ─────────────────
app.get("/api/chat/:sessionId", async (c) => {
  // Auth gate: require valid session AND resolve userId — Redis keys are
  // scoped by userId so one user's UUID is useless to another.
  const chatHistCookie = c.req.header("cookie");
  const chatHistToken = parseSessionCookie(chatHistCookie ?? null);
  let chatHistUser: { userId: string; email: string } | null = null;
  try {
    chatHistUser = chatHistToken
      ? await getSessionUser(chatHistToken, c.env.REDIS_URL, c.env.REDIS_TOKEN)
      : null;
  } catch (err) {
    if (err instanceof SessionStoreUnavailableError) {
      return c.json({ error: "Session store temporarily unavailable, please retry" }, 503);
    }
    throw err;
  }
  if (!chatHistUser) {
    return c.json({ error: "Authentication required" }, 401);
  }

  const { sessionId } = c.req.param();

  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(sessionId)) {
    return c.json({ error: "Invalid session ID format" }, 400);
  }

  try {
    const messages = await getSession(chatHistUser.userId, sessionId, c.env.REDIS_URL, c.env.REDIS_TOKEN);
    // Filter out system messages AND hidden app_note stage directions —
    // the client UI should never see either.
    const visible = messages.filter((m) => m.role !== "system" && m.kind !== "app_note");
    return c.json({ sessionId, messages: visible });
  } catch (err) {
    console.error(`chat_fetch_error [${sessionId}]:`, err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// ── Google Fonts proxy — edge-cached, same-origin ────────────────────────────
app.get("/fonts/gf/*", async (c) => {
  const url = new URL(c.req.url);
  const subpath = url.pathname.replace("/fonts/gf/", "");

  let targetUrl: string;
  let isFontFile = false;
  if (subpath.startsWith("s/") || subpath.endsWith(".woff2") || subpath.endsWith(".woff") || subpath.endsWith(".ttf")) {
    targetUrl = `https://fonts.gstatic.com/${subpath}`;
    isFontFile = true;
  } else {
    targetUrl = `https://fonts.googleapis.com/${subpath}${url.search}`;
  }

  const res = await fetch(targetUrl, {
    headers: { "User-Agent": c.req.header("user-agent") || "Mozilla/5.0" },
  });

  if (!res.ok) return new Response(res.body, { status: res.status });

  let body: ReadableStream | string | null = res.body;
  const contentType = res.headers.get("content-type") || "";
  const headers = new Headers(res.headers);

  if (contentType.includes("text/css")) {
    const css = await res.text();
    body = css.replace(/https:\/\/fonts\.gstatic\.com\//g, "/fonts/gf/");
  }

  if (isFontFile) {
    headers.set("Cache-Control", "public, max-age=31536000, immutable");
  } else {
    headers.set("Cache-Control", "public, max-age=86400, s-maxage=86400");
  }
  headers.set("Access-Control-Allow-Origin", "*");

  return new Response(body, { status: 200, headers });
});

// ── Redirect legacy /exercises/ (plural+hyphens) → /exercise/ (canonical) ────
app.get("/exercises/:slug", (c) => {
  const slug = c.req.param("slug");
  // Convert hyphens to underscores to match canonical exercise IDs
  const canonicalId = slug.replace(/-/g, "_");
  const url = new URL(c.req.url);
  return c.redirect(`${url.origin}/exercise/${canonicalId}`, 301);
});

// ── SSR + SPA fallback ───────────────────────────────────────────────────────
app.get("*", async (c) => {
  const url = new URL(c.req.url);

  // ── Legacy /play → /train 301 redirect ──────────────────────────────────
  // The workout runner route was renamed from /play to /train (issue #71).
  // Preserve all existing ChatGPT-generated links and GPT Store action
  // callbacks by permanently redirecting /play and /play/* at the edge.
  // Query string and hash are preserved automatically by Location header.
  if (url.pathname === '/play' || url.pathname.startsWith('/play/')) {
    const newPath = url.pathname.replace(/^\/play/, '/train');
    return c.redirect(`${url.origin}${newPath}${url.search}${url.hash}`, 301);
  }

  // ── Language detection from URL prefix ──────────────────────────────────
  const { lang, strippedPath } = extractLangFromPath(url.pathname);

  // Redirect bare lang prefix without trailing slash: /zh-TW → /zh-TW/
  if (lang !== 'en' && url.pathname === `/${lang}`) {
    return c.redirect(`${url.origin}/${lang}/`, 301);
  }

  // ── Accept-Language redirect for root path ──────────────────────────────
  // Skip redirect if user explicitly chose a language (via lang switcher)
  if (url.pathname === '/' && !url.searchParams.has('lang')) {
    const detectedLang = detectLangFromHeader(c.req.header('accept-language') || null);
    if (detectedLang !== 'en') {
      return c.redirect(`${url.origin}/${detectedLang}/`, 302);
    }
  }

  // Static assets — add Cache-Control headers (use original pathname, not stripped)
  if (url.pathname.startsWith("/assets/") || (url.pathname.includes(".") && !url.pathname.startsWith(`/${lang}/`))) {
    const response = await c.env.ASSETS.fetch(c.req.raw);
    const headers = new Headers(response.headers);

    // Fingerprinted JS/CSS bundles — immutable, cache forever
    if (/\.(js|css)$/.test(url.pathname)) {
      headers.set("Cache-Control", "public, max-age=31536000, immutable");
    }
    // Images — cache 1 week
    else if (/\.(webp|jpg|jpeg|png|svg|ico|gif)$/.test(url.pathname)) {
      headers.set("Cache-Control", "public, max-age=604800");
    }
    // Fonts — cache 1 year
    else if (/\.(woff2?|ttf|otf|eot)$/.test(url.pathname)) {
      headers.set("Cache-Control", "public, max-age=31536000, immutable");
    }

    return new Response(response.body, { status: response.status, headers });
  }

  // Resolve origin for meta tags
  const origin = url.origin;

  // Use stripped path (without lang prefix) for route matching
  const routePath = strippedPath;

  // Check if this route should be SSR-rendered
  const meta = getMetaForRoute(routePath, origin, lang as any);

  if (!meta) {
    // Non-SSR route — serve SPA shell with noindex to prevent accidental indexing
    const indexUrl = new URL("/index.html", c.req.url);
    const res = await c.env.ASSETS.fetch(indexUrl.toString());
    const clonedRes = res.clone();
    const html = await clonedRes.text();

    const processed = html
      .replace('lang="en"', `lang="${lang}"`)
      .replace('<!--ssr-head-->', '<meta name="robots" content="noindex, nofollow">');

    const headers = new Headers();
    for (const [key, value] of res.headers) {
      if (key.toLowerCase() !== 'content-type') {
        headers.set(key, value);
      }
    }
    headers.set('Content-Type', 'text/html; charset=utf-8');

    return new Response(processed, {
      status: res.status,
      headers,
    });
  }

  // ── SSR render ───────────────────────────────────────────────────────────
  try {
    // Fetch the HTML template
    const templateRes = await c.env.ASSETS.fetch(
      new URL("/index.html", c.req.url).toString()
    );
    let template = await templateRes.text();

    // Remove the static <title> tag — SSR injects its own
    template = template.replace(/<title>[^<]*<\/title>/, "");

    // Set the lang attribute on <html>
    template = template.replace('lang="en"', `lang="${lang}"`);

    // Split at markers
    const [beforeHead, afterHeadRaw] = template.split("<!--ssr-head-->");
    const [beforeOutlet, afterOutlet] = (afterHeadRaw || "").split(
      "<!--ssr-outlet-->"
    );

    // Generate meta tags HTML + hreflang links
    const metaHtml = renderMetaTagsHtml(meta);

    // Build hreflang link tags for SEO
    const hreflangTags = SUPPORTED_LANGUAGES.map(l => {
      const href = l === 'en' ? `${origin}${routePath}` : `${origin}/${l}${routePath}`;
      return `<link rel="alternate" hreflang="${l}" href="${href}">`;
    }).join('\n');
    const xDefaultTag = `<link rel="alternate" hreflang="x-default" href="${origin}${routePath}">`;

    // Render React to a readable stream (pass stripped path + lang)
    const { stream: reactStream } = await render(
      routePath + url.search,
      lang
    );

    // Compose the final streaming response
    const encoder = new TextEncoder();
    const { readable, writable } = new TransformStream();
    const writer = writable.getWriter();

    (async () => {
      try {
        // Read the full React stream to extract preload hints
        const reader = reactStream.getReader();
        const chunks: Uint8Array[] = [];
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          chunks.push(value);
        }

        // Decode the React HTML
        const decoder = new TextDecoder();
        let reactHtml = chunks.map(c => decoder.decode(c, { stream: true })).join('') + decoder.decode();

        // React 19 emits <link rel="preload"> hints at the start of the stream.
        // Strip them from the body and move to <head> to prevent hydration mismatch.
        const preloadLinks: string[] = [];
        reactHtml = reactHtml.replace(/<link\s+rel="preload"[^>]*\/>/g, (match) => {
          preloadLinks.push(match);
          return '';
        });

        const preloadHtml = preloadLinks.join('\n');

        // Inject hero image preload for LCP optimisation
        // Skip homepage — hero hidden on mobile (60% of traffic), desktop discovers from HTML
        let heroPreloadHtml = '';
        if (routePath === '/library') {
          heroPreloadHtml = `<link rel="preload" as="image" href="/library-hero-tall.webp" type="image/webp">`;
        } else if (meta.ogImage && routePath.startsWith('/exercise/')) {
          const heroPath = meta.ogImage.replace(origin, '');
          heroPreloadHtml = `<link rel="preload" as="image" href="${heroPath}">`;
        }

        // CJK fonts — use system stack (PingFang / Noto CJK / JhengHei) via
        // CSS :lang() rules in index.css. No Google Fonts download needed.
        // Previously this fetched 1.5 MB of font subsets on every CJK route.

        // Write head with injected meta + hreflang + preload hints
        await writer.write(
          encoder.encode(beforeHead + metaHtml + "\n" + hreflangTags + "\n" + xDefaultTag + "\n" + heroPreloadHtml + "\n" + preloadHtml + "\n" + beforeOutlet)
        );

        // Write React body (preload links removed)
        await writer.write(encoder.encode(reactHtml));

        // Write closing HTML
        await writer.write(encoder.encode(afterOutlet));
      } finally {
        await writer.close();
      }
    })();

    // Build Link headers for 103 Early Hints (Cloudflare caches these)
    // Priority: CSS (render-blocking) > fonts > hero image
    const cssMatch = template.match(/\/assets\/index-[^"]+\.css/);
    const linkHeaders: string[] = [];
    if (cssMatch) linkHeaders.push(`<${cssMatch[0]}>; rel=preload; as=style`);
    linkHeaders.push('</fonts/outfit-latin.woff2>; rel=preload; as=font; type="font/woff2"; crossorigin');
    // Hero image hint — skip homepage (hero hidden on mobile, 60% of traffic)
    if (routePath === '/library') {
      linkHeaders.push('</library-hero-tall.webp>; rel=preload; as=image');
    } else if (meta.ogImage && routePath.startsWith('/exercise/')) {
      linkHeaders.push(`<${meta.ogImage.replace(origin, '')}>; rel=preload; as=image`);
    }

    return new Response(readable, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "public, max-age=3600, s-maxage=86400",
        "Link": linkHeaders.join(', '),
      },
    });
  } catch (err) {
    console.error("SSR render error:", err);
    // Fallback to SPA on SSR failure
    const indexUrl = new URL("/index.html", c.req.url);
    return c.env.ASSETS.fetch(indexUrl.toString());
  }
});

export default app;
