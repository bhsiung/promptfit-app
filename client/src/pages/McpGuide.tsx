/**
 * McpGuide — Dedicated human & AI-agent guide for connecting to PromptFit via MCP
 * Route: /mcp-guide
 * Design: Morning Linen
 */

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocalePath } from '@/contexts/LangContext';
import Footer from '@/components/Footer';
import SiteLogo from '@/components/SiteLogo';

export const MCP_ENDPOINT = 'https://promptfit.coach/mcp';

export const CLIENT_CONFIG_SNIPPET = `{
  "mcpServers": {
    "promptfit": {
      "type": "http",
      "url": "https://promptfit.coach/mcp"
    }
  }
}`;

export const CREATE_PLAN_EXAMPLE = `{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "create_workout_plan",
    "arguments": {
      "title": "10-Min Full Body Express",
      "description": "Quick bodyweight session.",
      "steps": [
        {
          "type": "warmup",
          "exercise_id": "jumping_jack",
          "duration_sec": 45,
          "sets": 1,
          "set_rest_sec": 0,
          "rest_after_sec": 15
        },
        {
          "type": "work",
          "exercise_id": "push_up",
          "reps": 10,
          "duration_sec": 30,
          "sets": 3,
          "set_rest_sec": 15,
          "rest_after_sec": 0
        }
      ]
    }
  }
}`;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ marginBottom: 32 }}>
      <h2 style={{ fontSize: 19, fontWeight: 500, color: '#2C2018', marginBottom: 10 }}>{title}</h2>
      <div
        style={{
          fontSize: 13,
          color: '#2C2018',
          lineHeight: 1.75,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        {children}
      </div>
    </section>
  );
}

function CodeBlock({ code, testId }: { code: string; testId?: string }) {
  return (
    <pre
      data-testid={testId}
      style={{
        background: '#F3EDE3',
        border: '1px solid #DDD0BA',
        borderRadius: 10,
        padding: '12px 14px',
        fontSize: 12,
        lineHeight: 1.55,
        overflowX: 'auto',
        color: '#2C2018',
        margin: 0,
      }}
    >
      <code>{code}</code>
    </pre>
  );
}

export default function McpGuide() {
  const { t } = useTranslation('common');
  const lp = useLocalePath();
  const [copied, setCopied] = useState(false);

  const handleCopyEndpoint = async () => {
    try {
      await navigator.clipboard.writeText(MCP_ENDPOINT);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be unavailable in non-secure contexts
    }
  };

  return (
    <div style={{ background: '#F9F5EE', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header
        style={{
          background: 'rgba(249,245,238,0.94)',
          backdropFilter: 'blur(14px)',
          borderBottom: '1px solid #DDD0BA',
          position: 'sticky',
          top: 0,
          zIndex: 100,
          padding: '14px 48px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <SiteLogo />
        <a
          href={lp('/')}
          style={{
            fontSize: 13,
            color: '#7A5F3A',
            textDecoration: 'none',
            fontWeight: 500,
          }}
        >
          {t('mcpGuide.back', { defaultValue: '← Back to PromptFit' })}
        </a>
      </header>

      <main id="main" style={{ flex: 1, maxWidth: 760, margin: '0 auto', width: '100%', padding: '48px 32px 64px' }}>
        <div style={{ marginBottom: 32 }}>
          <p style={{ fontSize: 12, color: '#7D6340', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
            {t('mcpGuide.eyebrow', { defaultValue: 'Model Context Protocol (MCP)' })}
          </p>
          <h1 style={{ fontSize: 40, fontWeight: 400, color: '#2C2018', lineHeight: 1.12, marginBottom: 10 }}>
            {t('mcpGuide.heading', { defaultValue: 'Connect Any AI Agent to PromptFit' })}
          </h1>
          <p style={{ fontSize: 15, color: '#5D4B36', lineHeight: 1.6 }}>
            {t('mcpGuide.subtitle', {
              defaultValue:
                'Share this page or endpoint with any MCP-compatible AI assistant to generate interactive, voice-guided PromptFit workouts.',
            })}
          </p>
        </div>

        <div style={{ background: '#FDFAF5', border: '1px solid #EDE4D4', borderRadius: 16, padding: '32px 36px' }}>
          <Section title={t('mcpGuide.endpointTitle', { defaultValue: '1. MCP Server Endpoint' })}>
            <p>
              {t('mcpGuide.endpointDesc', {
                defaultValue: 'Stateless Streamable HTTP (JSON-RPC 2.0 over POST). No API key or account required:',
              })}
            </p>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <code
                data-testid="mcp-endpoint-url"
                style={{
                  background: '#F3EDE3',
                  border: '1px solid #DDD0BA',
                  borderRadius: 8,
                  padding: '8px 12px',
                  fontSize: 13,
                  color: '#2C2018',
                  flex: '1 1 auto',
                }}
              >
                {MCP_ENDPOINT}
              </code>
              <button
                type="button"
                onClick={handleCopyEndpoint}
                style={{
                  background: '#2C2018',
                  color: '#F9F5EE',
                  border: 'none',
                  borderRadius: 8,
                  padding: '9px 14px',
                  fontSize: 12,
                  fontWeight: 500,
                  cursor: 'pointer',
                }}
              >
                {copied
                  ? t('mcpGuide.copied', { defaultValue: 'Copied' })
                  : t('mcpGuide.copyUrl', { defaultValue: 'Copy URL' })}
              </button>
            </div>
          </Section>

          <Section title={t('mcpGuide.clientConfigTitle', { defaultValue: '2. MCP Client Configuration' })}>
            <p>
              {t('mcpGuide.clientConfigDesc', {
                defaultValue: 'Add PromptFit to Claude Desktop, Cursor, Antigravity, or any Streamable HTTP MCP client:',
              })}
            </p>
            <CodeBlock code={CLIENT_CONFIG_SNIPPET} />
          </Section>

          <Section title={t('mcpGuide.agentWorkflowTitle', { defaultValue: '3. Instructions for AI Agents' })}>
            <p>
              {t('mcpGuide.agentWorkflowIntro', {
                defaultValue: 'Follow this sequence when creating a workout for a user:',
              })}
            </p>
            <ol style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <li>
                <strong>initialize</strong> — POST JSON-RPC 2.0 <code>initialize</code> to <code>{MCP_ENDPOINT}</code>.
              </li>
              <li>
                <strong>Discover exercise IDs</strong> — read resource <code>promptfit://exercises</code> or call tool{' '}
                <code>list_exercises</code> (optional <code>query</code> filter) so every <code>exercise_id</code> is canonical.
              </li>
              <li>
                <strong>Create a playable plan</strong> — call tool <code>create_workout_plan</code> with{' '}
                <code>title</code>, <code>description</code>, and <code>steps[]</code>. Each step requires{' '}
                <code>type</code> (<code>warmup</code>, <code>work</code>, <code>core</code>, <code>rest</code>,{' '}
                <code>transition</code>, <code>cue</code>, or <code>check</code>), <code>exercise_id</code>,{' '}
                <code>sets</code>, <code>set_rest_sec</code>, <code>rest_after_sec</code>, and <code>duration_sec</code>{' '}
                (or <code>reps</code>).
              </li>
              <li>
                <strong>Share the link</strong> — return the generated <code>play_url</code>{' '}
                (<code>https://promptfit.coach/train?id=...</code>) to the user.
              </li>
            </ol>
          </Section>

          <Section title={t('mcpGuide.toolsTitle', { defaultValue: '4. Available Tools & Resources' })}>
            <ul style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <li>
                <code>create_workout_plan</code> — Validate and store a workout plan; returns <code>id</code> and{' '}
                <code>play_url</code>.
              </li>
              <li>
                <code>get_workout_plan</code> — Fetch a stored workout plan by its 22-character Base62 <code>id</code>.
              </li>
              <li>
                <code>list_exercises</code> — List supported canonical <code>exercise_id</code> values (optional{' '}
                <code>query</code> substring).
              </li>
              <li>
                <code>submit_feedback</code> — Submit bug, feature, or UX feedback (<code>category</code>,{' '}
                <code>message</code> min 10 chars, <code>source</code>).
              </li>
              <li>
                <code>promptfit://exercises</code> — Resource returning the full newline-delimited list of supported{' '}
                <code>exercise_id</code> values.
              </li>
            </ul>
          </Section>

          <Section title={t('mcpGuide.exampleTitle', { defaultValue: '5. Example JSON-RPC Request (10 Reps × 3 Sets)' })}>
            <p>
              {t('mcpGuide.setsExplain', {
                defaultValue:
                  'To create a workout in sets (e.g., 10 reps for 3 sets), set sets: 3, reps: 10, set_rest_sec for rest between sets, and rest_after_sec for rest before the next exercise:',
              })}
            </p>
            <CodeBlock code={CREATE_PLAN_EXAMPLE} testId="mcp-example-json" />
          </Section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
