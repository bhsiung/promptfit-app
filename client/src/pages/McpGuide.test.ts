/**
 * Executable documentation tests for McpGuide.tsx.
 * Ensures the documented endpoint, client config, tool/resource names, and
 * JSON-RPC example stay in sync with worker/mcp.ts and workoutSchema.ts.
 */
import { describe, it, expect, vi } from 'vitest';
import fs from 'fs';
import path from 'path';
import {
  MCP_ENDPOINT,
  CLIENT_CONFIG_SNIPPET,
  CREATE_PLAN_EXAMPLE,
} from './McpGuide';
import { TOOLS, RESOURCES, handleMcpRequest } from '../../../worker/mcp';
import { validateWorkoutPlan } from '../lib/workoutSchema';
import * as planService from '../../../worker/planService';

vi.mock('../../../worker/planService', () => ({
  storePlan: vi.fn().mockResolvedValue('AbCdEf1234567890123456'),
  fetchPlan: vi.fn(),
}));

describe('McpGuide documentation contract', () => {
  it('CLIENT_CONFIG_SNIPPET is valid JSON pointing to MCP_ENDPOINT', () => {
    const parsed = JSON.parse(CLIENT_CONFIG_SNIPPET);
    expect(parsed.mcpServers.promptfit.url).toBe(MCP_ENDPOINT);
  });

  it('documents every tool and resource exposed by worker/mcp.ts', () => {
    const guideSource = fs.readFileSync(path.resolve(__dirname, './McpGuide.tsx'), 'utf8');
    for (const tool of TOOLS) {
      expect(guideSource, `Missing tool "${tool.name}" in McpGuide.tsx`).toContain(tool.name);
    }
    for (const resource of RESOURCES) {
      expect(guideSource, `Missing resource "${resource.uri}" in McpGuide.tsx`).toContain(resource.uri);
    }
  });

  it('CREATE_PLAN_EXAMPLE passes workoutSchema validation and succeeds via handleMcpRequest', async () => {
    const rpcBody = JSON.parse(CREATE_PLAN_EXAMPLE);
    expect(rpcBody.method).toBe('tools/call');
    expect(rpcBody.params.name).toBe('create_workout_plan');

    const schemaResult = validateWorkoutPlan(rpcBody.params.arguments);
    expect(schemaResult.valid).toBe(true);

    const req = new Request(MCP_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(rpcBody),
    });
    const res = await handleMcpRequest(req, {
      REDIS_URL: 'https://redis.example.com',
      REDIS_TOKEN: 'token',
    });
    expect(res.status).toBe(200);
    const json = (await res.json()) as any;
    expect(json.result.isError).toBeFalsy();
    const payload = JSON.parse(json.result.content[0].text);
    expect(payload.id).toBe('AbCdEf1234567890123456');
    expect(payload.play_url).toBe('https://promptfit.coach/train?id=AbCdEf1234567890123456');
    expect(planService.storePlan).toHaveBeenCalled();
  });
});
