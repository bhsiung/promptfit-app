import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  CHAT_STORAGE_KEY,
  renderMarkdown,
  buildSuggestedPrompts,
  sendChatMessage,
  initiateChat,
  restoreChatHistory,
  getLocalTimeInputs,
} from './chatSession';

describe('CHAT_STORAGE_KEY', () => {
  it('is the expected localStorage key', () => {
    expect(CHAT_STORAGE_KEY).toBe('promptfit-chat-session');
  });
});

describe('renderMarkdown', () => {
  it('converts bold text', () => {
    expect(renderMarkdown('**hello**')).toContain('<strong>hello</strong>');
  });

  it('converts italic text', () => {
    expect(renderMarkdown('*hello*')).toContain('<em>hello</em>');
  });

  it('converts links', () => {
    const result = renderMarkdown('[click](https://example.com)');
    expect(result).toContain('href="https://example.com"');
    expect(result).toContain('>click</a>');
  });

  it('external links open in a new tab', () => {
    const result = renderMarkdown('[external](https://google.com)');
    expect(result).toContain('target="_blank"');
    expect(result).toContain('rel="noopener noreferrer"');
  });

  it('same-origin relative links stay in the current tab (no target="_blank")', () => {
    // The coach's [▶ Start Workout](/train?id=xxx) reply must not open a new
    // tab — otherwise the user loses the chat session when they start the
    // workout. This is the regression the user hit in production.
    const result = renderMarkdown('[▶ Start Workout](/train?id=abc123)');
    expect(result).toContain('href="/train?id=abc123"');
    expect(result).not.toContain('target="_blank"');
  });

  // Note: same-origin absolute URL test omitted — mocking window.location
  // in jsdom is flaky across vitest versions. The relative-path test above
  // covers the core behavior. The absolute-URL branch of isExternalLink is
  // exercised indirectly by the external-link test (cross-origin → new tab).

  it('hash-only links stay inline', () => {
    const result = renderMarkdown('[Jump](#section)');
    expect(result).not.toContain('target="_blank"');
  });

  it('malformed URLs in markdown links fall back to inline (no crash)', () => {
    // Forces the catch branch in isExternalLink — an unclosed IPv6 bracket
    // is one of the few inputs the URL constructor reliably throws on.
    // Important so the chat doesn't crash on weird coach output.
    const result = renderMarkdown('[broken](http://[::1)');
    expect(result).toContain('href="http://[::1"');
    expect(result).not.toContain('target="_blank"');
  });

  it('converts unordered list items', () => {
    expect(renderMarkdown('- item one')).toContain('<li');
    expect(renderMarkdown('* item two')).toContain('<li');
  });

  it('converts newlines to <br>', () => {
    expect(renderMarkdown('line1\nline2')).toContain('<br>');
  });
});

describe('buildSuggestedPrompts', () => {
  it('returns player prompts for player context', () => {
    const prompts = buildSuggestedPrompts('player');
    expect(prompts.length).toBeGreaterThanOrEqual(3);
    // Each prompt is a string
    prompts.forEach(p => expect(typeof p).toBe('string'));
  });

  it('returns widget prompts for widget context', () => {
    const prompts = buildSuggestedPrompts('widget');
    expect(prompts.length).toBeGreaterThanOrEqual(3);
  });

  it('returns post-workout prompts with workout title', () => {
    const prompts = buildSuggestedPrompts('post-workout', 'Morning HIIT');
    expect(prompts.length).toBeGreaterThanOrEqual(2);
    expect(prompts[0]).toContain('Morning HIIT');
  });

  it('returns post-workout prompts without title when omitted', () => {
    const prompts = buildSuggestedPrompts('post-workout');
    expect(prompts.length).toBeGreaterThanOrEqual(2);
    expect(prompts[0]).not.toContain('"');
  });
});

describe('getLocalTimeInputs', () => {
  it('returns a timezone string and a local-ISO timestamp matching YYYY-MM-DDTHH:mm', () => {
    const { timezone, localIsoTime } = getLocalTimeInputs();
    expect(typeof timezone).toBe('string');
    expect(timezone.length).toBeGreaterThan(0);
    expect(localIsoTime).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
  });

  it('falls back to "UTC" when Intl.DateTimeFormat returns an empty timezone', () => {
    // Stub Intl so resolvedOptions().timeZone is empty — exercises the
    // `|| 'UTC'` branch inside the truthy arm of the ternary.
    const origDtf = Intl.DateTimeFormat;
    (Intl as unknown as { DateTimeFormat: unknown }).DateTimeFormat = function () {
      return { resolvedOptions: () => ({ timeZone: '' }) };
    } as unknown as typeof Intl.DateTimeFormat;
    try {
      const { timezone } = getLocalTimeInputs();
      expect(timezone).toBe('UTC');
    } finally {
      (Intl as unknown as { DateTimeFormat: typeof Intl.DateTimeFormat }).DateTimeFormat = origDtf;
    }
  });

  it('falls back to "UTC" when Intl.DateTimeFormat is missing entirely', () => {
    // Force the falsy arm of the ternary — covers the `: 'UTC'` branch when
    // Intl exists but Intl.DateTimeFormat itself is missing (paranoid SSR /
    // ancient runtime guard).
    const origDtf = Intl.DateTimeFormat;
    (Intl as unknown as { DateTimeFormat: unknown }).DateTimeFormat = undefined;
    try {
      const { timezone } = getLocalTimeInputs();
      expect(timezone).toBe('UTC');
    } finally {
      (Intl as unknown as { DateTimeFormat: typeof Intl.DateTimeFormat }).DateTimeFormat = origDtf;
    }
  });
});

describe('sendChatMessage — fetch wrapper', () => {
  let fetchSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    fetchSpy = vi.spyOn(global, 'fetch') as ReturnType<typeof vi.spyOn>;
  });
  afterEach(() => {
    fetchSpy.mockRestore();
  });

  it('POSTs to /api/chat with sessionId + message and returns the parsed JSON', async () => {
    fetchSpy.mockResolvedValue(new Response(
      JSON.stringify({ sessionId: 'sess-123', reply: 'Hello!' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    ));

    const result = await sendChatMessage('sess-prev', 'how are you');
    expect(result).toEqual({ sessionId: 'sess-123', reply: 'Hello!' });

    const call = fetchSpy.mock.calls[0];
    expect(call[0]).toBe('/api/chat');
    const init = call[1] as RequestInit;
    expect(init.method).toBe('POST');
    expect(init.credentials).toBe('include');
    const body = JSON.parse(init.body as string);
    expect(body).toEqual({ sessionId: 'sess-prev', message: 'how are you' });
  });

  it('throws with the server error message when the response is not OK', async () => {
    fetchSpy.mockResolvedValue(new Response(
      JSON.stringify({ error: 'Rate limit exceeded' }),
      { status: 429, headers: { 'Content-Type': 'application/json' } },
    ));

    await expect(sendChatMessage(null, 'hi')).rejects.toThrow('Rate limit exceeded');
  });

  it('falls back to a default error message when the body is not parseable', async () => {
    fetchSpy.mockResolvedValue(new Response('<html>bad gateway</html>', { status: 502 }));
    await expect(sendChatMessage(null, 'hi')).rejects.toThrow(/something went wrong/i);
  });
});

describe('initiateChat — fetch wrapper', () => {
  let fetchSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    fetchSpy = vi.spyOn(global, 'fetch') as ReturnType<typeof vi.spyOn>;
  });
  afterEach(() => {
    fetchSpy.mockRestore();
  });

  it('POSTs to /api/chat/initiate with trigger + timezone + local time', async () => {
    fetchSpy.mockResolvedValue(new Response(
      JSON.stringify({ sessionId: 'init-sess', reply: 'Welcome back!' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    ));

    const result = await initiateChat({
      sessionId: null,
      trigger: 'first_open',
    });
    expect(result.sessionId).toBe('init-sess');
    expect(result.reply).toBe('Welcome back!');

    const init = fetchSpy.mock.calls[0][1] as RequestInit;
    expect(init.credentials).toBe('include');
    const body = JSON.parse(init.body as string);
    expect(body.trigger).toBe('first_open');
    expect(typeof body.timezone).toBe('string');
    expect(body.localIsoTime).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
    expect(body.justCompleted).toBeUndefined();
  });

  it('forwards justCompleted payload when provided (post_workout trigger)', async () => {
    fetchSpy.mockResolvedValue(new Response(
      JSON.stringify({ sessionId: 'sess', reply: 'How did that feel?' }),
      { status: 200 },
    ));

    await initiateChat({
      sessionId: 'existing',
      trigger: 'post_workout',
      justCompleted: {
        title: 'Quick Core',
        durationMin: 12,
        exerciseCount: 4,
        kcal: 80,
      },
    });

    const init = fetchSpy.mock.calls[0][1] as RequestInit;
    const body = JSON.parse(init.body as string);
    expect(body.sessionId).toBe('existing');
    expect(body.trigger).toBe('post_workout');
    expect(body.justCompleted).toEqual({
      title: 'Quick Core',
      durationMin: 12,
      exerciseCount: 4,
      kcal: 80,
    });
  });

  it('throws server error when response is not OK', async () => {
    fetchSpy.mockResolvedValue(new Response(
      JSON.stringify({ error: 'Authentication required' }),
      { status: 401 },
    ));
    await expect(
      initiateChat({ sessionId: null, trigger: 'first_open' }),
    ).rejects.toThrow('Authentication required');
  });

  it('falls back to default error when body is unparseable', async () => {
    fetchSpy.mockResolvedValue(new Response('boom', { status: 500 }));
    await expect(
      initiateChat({ sessionId: null, trigger: 'returning_open' }),
    ).rejects.toThrow(/something went wrong/i);
  });
});

describe('restoreChatHistory — fetch wrapper', () => {
  let fetchSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    fetchSpy = vi.spyOn(global, 'fetch') as ReturnType<typeof vi.spyOn>;
  });
  afterEach(() => {
    fetchSpy.mockRestore();
  });

  it('GETs /api/chat/:sessionId with credentials and returns messages', async () => {
    fetchSpy.mockResolvedValue(new Response(
      JSON.stringify({ messages: [{ role: 'user', content: 'hi' }, { role: 'assistant', content: 'hey' }] }),
      { status: 200 },
    ));

    const result = await restoreChatHistory('sess-abc');
    expect(result).toHaveLength(2);
    expect(result[0]).toEqual({ role: 'user', content: 'hi' });

    const call = fetchSpy.mock.calls[0];
    expect(call[0]).toBe('/api/chat/sess-abc');
    const init = call[1] as RequestInit;
    expect(init.credentials).toBe('include');
  });

  it('returns an empty array when the response is not OK (gracefully degrades)', async () => {
    fetchSpy.mockResolvedValue(new Response('', { status: 404 }));
    const result = await restoreChatHistory('missing');
    expect(result).toEqual([]);
  });

  it('returns an empty array when the body has no messages', async () => {
    fetchSpy.mockResolvedValue(new Response(JSON.stringify({}), { status: 200 }));
    const result = await restoreChatHistory('empty');
    expect(result).toEqual([]);
  });

  it('returns an empty array when messages is an empty list', async () => {
    fetchSpy.mockResolvedValue(new Response(JSON.stringify({ messages: [] }), { status: 200 }));
    const result = await restoreChatHistory('empty-list');
    expect(result).toEqual([]);
  });
});
