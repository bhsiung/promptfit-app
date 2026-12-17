import { describe, it, expect, vi, beforeEach } from "vitest";
import { handleMcpRequest, type McpEnv } from "./mcp";
import * as planService from "./planService";

vi.mock("./planService", () => ({
  storePlan: vi.fn(),
  fetchPlan: vi.fn(),
}));

const baseEnv: McpEnv = {
  REDIS_URL: "https://redis.example.com",
  REDIS_TOKEN: "token",
  GITHUB_PAT: "ghp_test",
};

function makeReq(body: unknown, method = "POST"): Request {
  return new Request("https://promptfit.coach/mcp", {
    method,
    headers: { "Content-Type": "application/json" },
    body: method === "POST" ? JSON.stringify(body) : undefined,
  });
}

describe("MCP endpoint handler", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 405 for GET and DELETE", async () => {
    const getRes = await handleMcpRequest(makeReq(null, "GET"), baseEnv);
    expect(getRes.status).toBe(405);

    const delRes = await handleMcpRequest(makeReq(null, "DELETE"), baseEnv);
    expect(delRes.status).toBe(405);
  });

  it("returns parse error (-32700) on invalid JSON", async () => {
    const req = new Request("https://promptfit.coach/mcp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{bad json",
    });
    const res = await handleMcpRequest(req, baseEnv);
    expect(res.status).toBe(400);
    const json = (await res.json()) as any;
    expect(json.error.code).toBe(-32700);
  });

  it("handles initialize", async () => {
    const res = await handleMcpRequest(
      makeReq({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} }),
      baseEnv
    );
    expect(res.status).toBe(200);
    const json = (await res.json()) as any;
    expect(json.id).toBe(1);
    expect(json.result.protocolVersion).toBe("2025-03-26");
    expect(json.result.serverInfo.name).toBe("promptfit-mcp");
    expect(json.result.capabilities).toEqual({ tools: {}, resources: {} });
  });

  it("returns 202 for notifications (no id)", async () => {
    const res = await handleMcpRequest(
      makeReq({ jsonrpc: "2.0", method: "notifications/initialized" }),
      baseEnv
    );
    expect(res.status).toBe(202);
  });

  it("handles ping", async () => {
    const res = await handleMcpRequest(
      makeReq({ jsonrpc: "2.0", id: 2, method: "ping" }),
      baseEnv
    );
    const json = (await res.json()) as any;
    expect(json).toEqual({ jsonrpc: "2.0", id: 2, result: {} });
  });

  it("lists tools via tools/list", async () => {
    const res = await handleMcpRequest(
      makeReq({ jsonrpc: "2.0", id: 3, method: "tools/list" }),
      baseEnv
    );
    const json = (await res.json()) as any;
    const names = json.result.tools.map((t: any) => t.name);
    expect(names).toEqual([
      "create_workout_plan",
      "get_workout_plan",
      "list_exercises",
      "submit_feedback",
    ]);
  });

  it("calls list_exercises with and without query filter", async () => {
    const allRes = await handleMcpRequest(
      makeReq({
        jsonrpc: "2.0",
        id: 40,
        method: "tools/call",
        params: { name: "list_exercises" },
      }),
      baseEnv
    );
    const allJson = (await allRes.json()) as any;
    expect(allJson.result.isError).toBeFalsy();
    const allParsed = JSON.parse(allJson.result.content[0].text);
    expect(allParsed.count).toBeGreaterThan(50);

    const res = await handleMcpRequest(
      makeReq({
        jsonrpc: "2.0",
        id: 4,
        method: "tools/call",
        params: { name: "list_exercises", arguments: { query: "push_up" } },
      }),
      baseEnv
    );
    const json = (await res.json()) as any;
    expect(json.result.isError).toBeFalsy();
    const parsed = JSON.parse(json.result.content[0].text);
    expect(parsed.exercises).toContain("push_up");
    expect(parsed.exercises).toContain("incline_push_up");
  });

  it("calls create_workout_plan and returns id + play_url", async () => {
    vi.mocked(planService.storePlan).mockResolvedValue("AbCdEf1234567890123456");

    const res = await handleMcpRequest(
      makeReq({
        jsonrpc: "2.0",
        id: 5,
        method: "tools/call",
        params: {
          name: "create_workout_plan",
          arguments: {
            title: "Quick Push",
            description: "Chest and triceps",
            steps: [
              {
                type: "work",
                exercise_id: "push_up",
                duration_sec: 30,
                sets: 2,
                set_rest_sec: 15,
                rest_after_sec: 0,
              },
            ],
          },
        },
      }),
      baseEnv
    );

    const json = (await res.json()) as any;
    expect(json.result.isError).toBeFalsy();
    const payload = JSON.parse(json.result.content[0].text);
    expect(payload.id).toBe("AbCdEf1234567890123456");
    expect(payload.play_url).toBe("https://promptfit.coach/train?id=AbCdEf1234567890123456");
  });

  it("returns isError on invalid create_workout_plan payload", async () => {
    const res = await handleMcpRequest(
      makeReq({
        jsonrpc: "2.0",
        id: 6,
        method: "tools/call",
        params: { name: "create_workout_plan", arguments: { title: "Missing steps" } },
      }),
      baseEnv
    );
    const json = (await res.json()) as any;
    expect(json.result.isError).toBe(true);
    expect(planService.storePlan).not.toHaveBeenCalled();
  });

  it("calls get_workout_plan for valid and invalid IDs", async () => {
    const badRes = await handleMcpRequest(
      makeReq({
        jsonrpc: "2.0",
        id: 7,
        method: "tools/call",
        params: { name: "get_workout_plan", arguments: { id: "bad-id" } },
      }),
      baseEnv
    );
    const badJson = (await badRes.json()) as any;
    expect(badJson.result.isError).toBe(true);

    vi.mocked(planService.fetchPlan).mockResolvedValue({ title: "Quick Push", steps: [] });
    const okRes = await handleMcpRequest(
      makeReq({
        jsonrpc: "2.0",
        id: 8,
        method: "tools/call",
        params: { name: "get_workout_plan", arguments: { id: "AbCdEf1234567890123456" } },
      }),
      baseEnv
    );
    const okJson = (await okRes.json()) as any;
    expect(okJson.result.isError).toBeFalsy();
    expect(JSON.parse(okJson.result.content[0].text)).toEqual({ title: "Quick Push", steps: [] });
  });

  it("lists and reads resources", async () => {
    const listRes = await handleMcpRequest(
      makeReq({ jsonrpc: "2.0", id: 9, method: "resources/list" }),
      baseEnv
    );
    const listJson = (await listRes.json()) as any;
    expect(listJson.result.resources[0].uri).toBe("promptfit://exercises");

    const readRes = await handleMcpRequest(
      makeReq({
        jsonrpc: "2.0",
        id: 10,
        method: "resources/read",
        params: { uri: "promptfit://exercises" },
      }),
      baseEnv
    );
    const readJson = (await readRes.json()) as any;
    expect(readJson.result.contents[0].text).toContain("push_up");
  });

  it("returns -32601 for unknown method", async () => {
    const res = await handleMcpRequest(
      makeReq({ jsonrpc: "2.0", id: 11, method: "unknown/method" }),
      baseEnv
    );
    const json = (await res.json()) as any;
    expect(json.error.code).toBe(-32601);
  });

  it("returns -32600 for invalid JSON-RPC request", async () => {
    const res = await handleMcpRequest(makeReq({ id: 12, method: "ping" }), baseEnv);
    expect(res.status).toBe(400);
    const json = (await res.json()) as any;
    expect(json.error.code).toBe(-32600);

    const nullRes = await handleMcpRequest(makeReq(null), baseEnv);
    expect(nullRes.status).toBe(400);
    expect(((await nullRes.json()) as any).error.code).toBe(-32600);
  });

  it("returns -32602 for unknown tool and unknown resource", async () => {
    const toolRes = await handleMcpRequest(
      makeReq({ jsonrpc: "2.0", id: 13, method: "tools/call" }),
      baseEnv
    );
    expect(((await toolRes.json()) as any).error.code).toBe(-32602);

    const resRes = await handleMcpRequest(
      makeReq({ jsonrpc: "2.0", id: 14, method: "resources/read" }),
      baseEnv
    );
    expect(((await resRes.json()) as any).error.code).toBe(-32602);
  });

  it("returns not_found when get_workout_plan misses Redis", async () => {
    vi.mocked(planService.fetchPlan).mockResolvedValue(null);
    const res = await handleMcpRequest(
      makeReq({
        jsonrpc: "2.0",
        id: 15,
        method: "tools/call",
        params: { name: "get_workout_plan", arguments: { id: "AbCdEf1234567890123456" } },
      }),
      baseEnv
    );
    const json = (await res.json()) as any;
    expect(json.result.isError).toBe(true);
    expect(JSON.parse(json.result.content[0].text).reason).toBe("not_found");
  });

  it("uses custom baseUrl and rejects >64KB plans in create_workout_plan", async () => {
    vi.mocked(planService.storePlan).mockResolvedValue("AbCdEf1234567890123456");
    const okRes = await handleMcpRequest(
      makeReq({
        jsonrpc: "2.0",
        id: 16,
        method: "tools/call",
        params: {
          name: "create_workout_plan",
          arguments: {
            title: "Quick Push",
            description: "Chest",
            steps: [
              {
                type: "work",
                exercise_id: "push_up",
                duration_sec: 30,
                sets: 1,
                set_rest_sec: 0,
                rest_after_sec: 0,
              },
            ],
          },
        },
      }),
      baseEnv,
      "http://localhost:8787"
    );
    const okJson = (await okRes.json()) as any;
    expect(JSON.parse(okJson.result.content[0].text).play_url).toBe(
      "http://localhost:8787/train?id=AbCdEf1234567890123456"
    );

    const bigRes = await handleMcpRequest(
      makeReq({
        jsonrpc: "2.0",
        id: 17,
        method: "tools/call",
        params: {
          name: "create_workout_plan",
          arguments: { title: "x".repeat(70_000), description: "y", steps: [] },
        },
      }),
      baseEnv
    );
    expect(((await bigRes.json()) as any).result.isError).toBe(true);
  });

  it("handles submit_feedback validation, missing PAT, success, and GitHub error", async () => {
    const invalidRes = await handleMcpRequest(
      makeReq({
        jsonrpc: "2.0",
        id: 18,
        method: "tools/call",
        params: { name: "submit_feedback", arguments: { category: "bug", message: "short", source: "gpt" } },
      }),
      baseEnv
    );
    expect(((await invalidRes.json()) as any).result.isError).toBe(true);

    const noPatRes = await handleMcpRequest(
      makeReq({
        jsonrpc: "2.0",
        id: 19,
        method: "tools/call",
        params: {
          name: "submit_feedback",
          arguments: { category: "feature", message: "Add a rest timer chime please", source: "gpt" },
        },
      }),
      { REDIS_URL: baseEnv.REDIS_URL, REDIS_TOKEN: baseEnv.REDIS_TOKEN }
    );
    expect(((await noPatRes.json()) as any).result.isError).toBe(true);

    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ html_url: "https://github.com/bhsiung/promptfit-app/issues/99" }), {
          status: 201,
        })
      )
      .mockResolvedValueOnce(new Response("Upstream error", { status: 502 }));

    const okRes = await handleMcpRequest(
      makeReq({
        jsonrpc: "2.0",
        id: 20,
        method: "tools/call",
        params: {
          name: "submit_feedback",
          arguments: {
            category: "feature",
            message: "Add a rest timer chime please",
            context: "Upper body workout",
            source: "gpt",
          },
        },
      }),
      baseEnv
    );
    const okJson = (await okRes.json()) as any;
    expect(okJson.result.isError).toBeFalsy();
    expect(JSON.parse(okJson.result.content[0].text)).toEqual({
      success: true,
      issueUrl: "https://github.com/bhsiung/promptfit-app/issues/99",
    });

    const failRes = await handleMcpRequest(
      makeReq({
        jsonrpc: "2.0",
        id: 21,
        method: "tools/call",
        params: {
          name: "submit_feedback",
          arguments: {
            category: "bug",
            message: "Something broke during workout and this message is over sixty characters long",
            source: "site",
          },
        },
      }),
      baseEnv
    );
    expect(((await failRes.json()) as any).result.isError).toBe(true);
    fetchSpy.mockRestore();
  });

  it("returns JSON-RPC -32603 when a tool throws unexpectedly", async () => {
    vi.mocked(planService.storePlan).mockRejectedValue(new Error("Redis down"));
    const res = await handleMcpRequest(
      makeReq({
        jsonrpc: "2.0",
        id: 22,
        method: "tools/call",
        params: {
          name: "create_workout_plan",
          arguments: {
            title: "Quick Push",
            description: "Chest",
            steps: [
              {
                type: "work",
                exercise_id: "push_up",
                duration_sec: 30,
                sets: 1,
                set_rest_sec: 0,
                rest_after_sec: 0,
              },
            ],
          },
        },
      }),
      baseEnv
    );
    const json = (await res.json()) as any;
    expect(json.error.code).toBe(-32603);
  });
});
