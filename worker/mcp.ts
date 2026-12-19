/**
 * Stateless MCP (Model Context Protocol) Streamable HTTP handler for PromptFit.
 * Exposes workout plan creation/lookup, exercise discovery, and feedback submission
 * over JSON-RPC 2.0 at POST /mcp without Durable Objects or extra dependencies.
 */
import { ALLOWED_EXERCISE_IDS, validateWorkoutPlan } from "../client/src/lib/workoutSchema";
import {
  FEEDBACK_CATEGORIES,
  FEEDBACK_SOURCES,
  validateFeedback,
  type FeedbackPayload,
} from "../client/src/lib/feedback";
import { isValidPlanIdShape } from "../client/src/lib/planId";
import { fetchPlan, storePlan } from "./planService";

export type McpEnv = {
  REDIS_URL: string;
  REDIS_TOKEN: string;
  GITHUB_PAT?: string;
};

type JsonRpcId = string | number | null;
type JsonRpcRequest = {
  jsonrpc?: string;
  id?: JsonRpcId;
  method?: string;
  params?: Record<string, unknown>;
};

const PROTOCOL_VERSION = "2025-03-26";
const SERVER_INFO = { name: "promptfit-mcp", version: "1.0.0" };
const GITHUB_REPO = "bhsiung/promptfit-app";
const MAX_PLAN_BYTES = 64 * 1024;

export const TOOLS = [
  {
    name: "create_workout_plan",
    description:
      "Validate and store a PromptFit workout plan, returning a playable plan ID and /train?id= URL.",
    inputSchema: {
      type: "object",
      required: ["title", "description", "steps"],
      properties: {
        title: { type: "string", description: "Short workout title, e.g. 20-Min Upper Body" },
        description: { type: "string", description: "Brief workout summary" },
        steps: {
          type: "array",
          description: "Ordered workout steps",
          items: {
            type: "object",
            required: ["type", "exercise_id", "sets", "set_rest_sec", "rest_after_sec"],
            properties: {
              type: {
                type: "string",
                enum: ["warmup", "work", "core", "rest", "transition", "cue", "check"],
              },
              exercise_id: { type: "string", description: "Canonical exercise ID (use list_exercises)" },
              duration_sec: { type: "integer" },
              reps: { type: "integer" },
              sets: { type: "integer" },
              set_rest_sec: { type: "integer" },
              rest_after_sec: { type: "integer" },
              label: { type: "string" },
            },
          },
        },
      },
    },
  },
  {
    name: "get_workout_plan",
    description: "Fetch a stored PromptFit workout plan by its 22-character Base62 plan ID.",
    inputSchema: {
      type: "object",
      required: ["id"],
      properties: {
        id: { type: "string", description: "22-character Base62 plan ID" },
      },
    },
  },
  {
    name: "list_exercises",
    description: "List supported PromptFit exercise IDs, optionally filtered by a substring query.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Optional case-insensitive filter substring" },
      },
    },
  },
  {
    name: "submit_feedback",
    description: "Submit PromptFit bug report, feature request, or UX feedback as a GitHub issue.",
    inputSchema: {
      type: "object",
      required: ["category", "message", "source"],
      properties: {
        category: { type: "string", enum: [...FEEDBACK_CATEGORIES] },
        message: { type: "string", minLength: 10 },
        context: { type: "string" },
        source: { type: "string", enum: [...FEEDBACK_SOURCES] },
      },
    },
  },
] as const;

export const RESOURCES = [
  {
    uri: "promptfit://exercises",
    name: "PromptFit Exercise Reference",
    description: "Complete list of canonical PromptFit exercise_id values",
    mimeType: "text/plain",
  },
] as const;

function jsonRpcResult(id: JsonRpcId, result: unknown, status = 200): Response {
  return Response.json({ jsonrpc: "2.0", id, result }, { status });
}

function jsonRpcError(id: JsonRpcId, code: number, message: string, status = 200): Response {
  return Response.json({ jsonrpc: "2.0", id, error: { code, message } }, { status });
}

function toolSuccess(data: unknown) {
  return { content: [{ type: "text", text: JSON.stringify(data) }] };
}

function toolError(data: unknown) {
  return { content: [{ type: "text", text: JSON.stringify(data) }], isError: true };
}

async function handleToolCall(
  name: string | undefined,
  args: Record<string, unknown>,
  env: McpEnv,
  baseUrl: string
) {
  switch (name) {
    case "list_exercises": {
      const q = typeof args.query === "string" ? args.query.trim().toLowerCase() : "";
      const exercises = q
        ? ALLOWED_EXERCISE_IDS.filter((id) => id.includes(q))
        : [...ALLOWED_EXERCISE_IDS];
      return toolSuccess({ count: exercises.length, exercises });
    }

    case "create_workout_plan": {
      const bytes = new TextEncoder().encode(JSON.stringify(args)).length;
      if (bytes > MAX_PLAN_BYTES) {
        return toolError({ error: "Payload too large", max_bytes: MAX_PLAN_BYTES });
      }
      const validation = validateWorkoutPlan(args);
      if (!validation.valid) {
        return toolError({ error: "Validation failed", details: validation.errors });
      }
      const id = await storePlan(args, env.REDIS_URL, env.REDIS_TOKEN);
      return toolSuccess({ id, play_url: `${baseUrl}/train?id=${id}` });
    }

    case "get_workout_plan": {
      const id = typeof args.id === "string" ? args.id : "";
      if (!isValidPlanIdShape(id)) {
        return toolError({ error: "This link was not created by PromptFit", reason: "malformed_id" });
      }
      const plan = await fetchPlan(id, env.REDIS_URL, env.REDIS_TOKEN);
      if (!plan) {
        return toolError({ error: "Plan not found or expired", reason: "not_found" });
      }
      return toolSuccess(plan);
    }

    case "submit_feedback": {
      const validation = validateFeedback(args);
      if (!validation.valid) {
        return toolError({ error: "Validation failed", details: validation.errors });
      }
      if (!env.GITHUB_PAT) {
        return toolError({ error: "Feedback service is not configured (GITHUB_PAT missing)." });
      }
      const payload = args as unknown as FeedbackPayload;
      const titleMsg =
        payload.message.length > 60 ? `${payload.message.slice(0, 60)}...` : payload.message;
      const bodyParts = [
        `**Category:** ${payload.category}`,
        `**Source:** ${payload.source}`,
        "",
        "## Message",
        payload.message,
      ];
      if (payload.context) bodyParts.push("", "## Context", payload.context);
      bodyParts.push("", "---", "_Submitted via PromptFit MCP_");

      const res = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/issues`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.GITHUB_PAT}`,
          Accept: "application/vnd.github+json",
          "Content-Type": "application/json",
          "User-Agent": "PromptFit-MCP",
          "X-GitHub-Api-Version": "2022-11-28",
        },
        body: JSON.stringify({
          title: `[Feedback/${payload.category}] ${titleMsg}`,
          body: bodyParts.join("\n"),
          labels: ["feedback", payload.source === "gpt" ? "from-gpt" : "from-site"],
        }),
      });
      if (!res.ok) {
        return toolError({ error: `Failed to create feedback issue (${res.status})` });
      }
      const issue = (await res.json()) as { html_url: string };
      return toolSuccess({ success: true, issueUrl: issue.html_url });
    }

    default:
      return null;
  }
}

/** Handle a stateless MCP Streamable HTTP request. */
export async function handleMcpRequest(
  request: Request,
  env: McpEnv,
  baseUrl = "https://promptfit.coach"
): Promise<Response> {
  if (request.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405, headers: { Allow: "POST" } });
  }

  let body: JsonRpcRequest;
  try {
    body = (await request.json()) as JsonRpcRequest;
  } catch {
    return jsonRpcError(null, -32700, "Parse error", 400);
  }

  if (!body || typeof body !== "object" || body.jsonrpc !== "2.0" || !body.method) {
    return jsonRpcError(body?.id ?? null, -32600, "Invalid Request", 400);
  }

  // Notifications have no id and expect 202 Accepted with no body
  if (body.id === undefined) {
    return new Response(null, { status: 202 });
  }

  const id = body.id;
  const params = body.params ?? {};

  switch (body.method) {
    case "initialize":
      return jsonRpcResult(id, {
        protocolVersion: PROTOCOL_VERSION,
        capabilities: { tools: {}, resources: {} },
        serverInfo: SERVER_INFO,
      });

    case "ping":
      return jsonRpcResult(id, {});

    case "tools/list":
      return jsonRpcResult(id, { tools: TOOLS });

    case "tools/call": {
      const toolName = typeof params.name === "string" ? params.name : undefined;
      const args =
        params.arguments && typeof params.arguments === "object"
          ? (params.arguments as Record<string, unknown>)
          : {};
      try {
        const result = await handleToolCall(toolName, args, env, baseUrl);
        if (!result) return jsonRpcError(id, -32602, `Unknown tool: ${toolName ?? ""}`);
        return jsonRpcResult(id, result);
      } catch {
        return jsonRpcError(id, -32603, "Internal error");
      }
    }

    case "resources/list":
      return jsonRpcResult(id, { resources: RESOURCES });

    case "resources/read": {
      if (params.uri !== "promptfit://exercises") {
        return jsonRpcError(id, -32602, `Unknown resource: ${String(params.uri ?? "")}`);
      }
      return jsonRpcResult(id, {
        contents: [
          {
            uri: "promptfit://exercises",
            mimeType: "text/plain",
            text: ALLOWED_EXERCISE_IDS.join("\n"),
          },
        ],
      });
    }

    default:
      return jsonRpcError(id, -32601, `Method not found: ${body.method}`);
  }
}
