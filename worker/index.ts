import { Hono } from "hono";
import { cors } from "hono/cors";
import { validateWorkoutPlan } from "../client/src/lib/workoutSchema";
import { storePlan, fetchPlan } from "./planService";
import { getMetaForRoute } from "../client/src/lib/meta";
import { renderMetaTagsHtml } from "../client/src/lib/renderMetaTags";
import { render } from "../dist/server/entry-server.js";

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

// ── SSR + SPA fallback ───────────────────────────────────────────────────────
app.get("*", async (c) => {
  const url = new URL(c.req.url);

  // Static assets — add Cache-Control headers
  if (url.pathname.startsWith("/assets/") || url.pathname.includes(".")) {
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

  // Check if this route should be SSR-rendered
  const meta = getMetaForRoute(url.pathname, origin);

  if (!meta) {
    // Non-SSR route — serve SPA shell
    const indexUrl = new URL("/index.html", c.req.url);
    return c.env.ASSETS.fetch(indexUrl.toString());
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


    // Split at markers
    const [beforeHead, afterHeadRaw] = template.split("<!--ssr-head-->");
    const [beforeOutlet, afterOutlet] = (afterHeadRaw || "").split(
      "<!--ssr-outlet-->"
    );

    // Generate meta tags HTML
    const metaHtml = renderMetaTagsHtml(meta);

    // Render React to a readable stream
    const { stream: reactStream } = await render(
      url.pathname + url.search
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

        // Write head with injected meta + preload hints
        await writer.write(
          encoder.encode(beforeHead + metaHtml + "\n" + preloadHtml + "\n" + beforeOutlet)
        );

        // Write React body (preload links removed)
        await writer.write(encoder.encode(reactHtml));

        // Write closing HTML
        await writer.write(encoder.encode(afterOutlet));
      } finally {
        await writer.close();
      }
    })();

    return new Response(readable, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "public, max-age=3600, s-maxage=86400",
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
