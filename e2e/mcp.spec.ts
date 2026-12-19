import { test, expect } from '@playwright/test';

async function mcpPost(
  request: import('@playwright/test').APIRequestContext,
  body: Record<string, unknown>,
) {
  return request.post('/mcp', {
    headers: { 'Content-Type': 'application/json' },
    data: body,
  });
}

test.describe('MCP endpoint (/mcp)', () => {
  test('GET /mcp returns 405 Method Not Allowed', async ({ request }) => {
    const res = await request.get('/mcp');
    expect(res.status()).toBe(405);
  });

  test('initialize, notification, ping, tools/list, and resources/read work', async ({ request }) => {
    const initRes = await mcpPost(request, {
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: {},
    });
    expect(initRes.status()).toBe(200);
    const initJson = await initRes.json();
    expect(initJson.result.protocolVersion).toBe('2025-03-26');
    expect(initJson.result.serverInfo.name).toBe('promptfit-mcp');

    const notifRes = await mcpPost(request, {
      jsonrpc: '2.0',
      method: 'notifications/initialized',
    });
    expect(notifRes.status()).toBe(202);

    const pingRes = await mcpPost(request, { jsonrpc: '2.0', id: 2, method: 'ping' });
    expect(pingRes.status()).toBe(200);
    expect((await pingRes.json()).result).toEqual({});

    const toolsRes = await mcpPost(request, { jsonrpc: '2.0', id: 3, method: 'tools/list' });
    expect(toolsRes.status()).toBe(200);
    const toolNames = (await toolsRes.json()).result.tools.map((t: { name: string }) => t.name);
    expect(toolNames).toEqual([
      'create_workout_plan',
      'get_workout_plan',
      'list_exercises',
      'submit_feedback',
    ]);

    const exRes = await mcpPost(request, {
      jsonrpc: '2.0',
      id: 4,
      method: 'tools/call',
      params: { name: 'list_exercises', arguments: { query: 'push_up' } },
    });
    expect(exRes.status()).toBe(200);
    const exPayload = JSON.parse((await exRes.json()).result.content[0].text);
    expect(exPayload.exercises).toContain('push_up');

    const readRes = await mcpPost(request, {
      jsonrpc: '2.0',
      id: 5,
      method: 'resources/read',
      params: { uri: 'promptfit://exercises' },
    });
    expect(readRes.status()).toBe(200);
    expect((await readRes.json()).result.contents[0].text).toContain('push_up');
  });

  test('validates tool inputs without external side effects', async ({ request }) => {
    const badPlanRes = await mcpPost(request, {
      jsonrpc: '2.0',
      id: 6,
      method: 'tools/call',
      params: { name: 'create_workout_plan', arguments: { title: 'Invalid' } },
    });
    expect((await badPlanRes.json()).result.isError).toBe(true);

    const badIdRes = await mcpPost(request, {
      jsonrpc: '2.0',
      id: 7,
      method: 'tools/call',
      params: { name: 'get_workout_plan', arguments: { id: 'bad-id' } },
    });
    const badIdPayload = JSON.parse((await badIdRes.json()).result.content[0].text);
    expect(badIdPayload.reason).toBe('malformed_id');

    const badFbRes = await mcpPost(request, {
      jsonrpc: '2.0',
      id: 8,
      method: 'tools/call',
      params: { name: 'submit_feedback', arguments: { category: 'bug', message: 'short', source: 'gpt' } },
    });
    expect((await badFbRes.json()).result.isError).toBe(true);
  });

  test('create_workout_plan and get_workout_plan round-trip against Redis', async ({ request }) => {
    test.skip(!!process.env.E2E_BOT_SCOPE, 'Requires Upstash Redis credentials in .dev.vars');

    const createRes = await mcpPost(request, {
      jsonrpc: '2.0',
      id: 9,
      method: 'tools/call',
      params: {
        name: 'create_workout_plan',
        arguments: {
          title: 'MCP E2E Smoke',
          description: 'Content-addressed E2E smoke test',
          steps: [
            {
              type: 'work',
              exercise_id: 'push_up',
              reps: 10,
              duration_sec: 30,
              sets: 2,
              set_rest_sec: 15,
              rest_after_sec: 0,
            },
          ],
        },
      },
    });
    expect(createRes.status()).toBe(200);
    const createJson = await createRes.json();
    expect(createJson.result.isError).toBeFalsy();
    const { id } = JSON.parse(createJson.result.content[0].text);
    expect(id).toHaveLength(22);

    const getRes = await mcpPost(request, {
      jsonrpc: '2.0',
      id: 10,
      method: 'tools/call',
      params: { name: 'get_workout_plan', arguments: { id } },
    });
    expect(getRes.status()).toBe(200);
    const getJson = await getRes.json();
    expect(getJson.result.isError).toBeFalsy();
    expect(JSON.parse(getJson.result.content[0].text).title).toBe('MCP E2E Smoke');
  });

  test('/mcp-guide page renders MCP endpoint and its example payload works live', async ({ page, request }) => {
    await page.goto('/mcp-guide');
    await expect(page.getByTestId('mcp-endpoint-url')).toHaveText('https://promptfit.coach/mcp');
    const exampleText = await page.getByTestId('mcp-example-json').textContent();
    expect(exampleText).toBeTruthy();

    if (!process.env.E2E_BOT_SCOPE) {
      const rpcRes = await mcpPost(request, JSON.parse(exampleText!));
      expect(rpcRes.status()).toBe(200);
      const rpcJson = await rpcRes.json();
      expect(rpcJson.result.isError).toBeFalsy();
      const { id } = JSON.parse(rpcJson.result.content[0].text);
      expect(id).toHaveLength(22);
    }
  });
});
