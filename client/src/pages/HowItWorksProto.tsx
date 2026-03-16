/**
 * HowItWorksProto — Step-by-step "How it works" section
 * Steps 1-2: real phone screenshots (ChatGPT UI)
 * Steps 3-4: live iframes of our actual app pages (auto-updates with UI changes)
 * Route: /proto/how-it-works
 */

import { useState, useEffect, useRef } from 'react';

// ─── Responsive styles ────────────────────────────────────────────────────────

const CSS = `
  .hiw-wrap {
    max-width: 1100px;
    margin: 0 auto;
    padding: 64px 48px 96px;
  }
  .hiw-steps {
    display: flex;
    flex-direction: column;
    gap: 80px;
  }
  .hiw-step-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 48px;
    align-items: center;
  }
  .hiw-step-text {
    display: flex;
    flex-direction: column;
    justify-content: center;
  }
  .hiw-step-text--left  { padding: 0 40px 0 0; }
  .hiw-step-text--right { padding: 0 0 0 40px; }
  .hiw-step-row--flip .hiw-step-visual { order: -1; }
  .hiw-b-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 20px;
  }

  @media (max-width: 760px) {
    .hiw-wrap { padding: 40px 24px 72px; }
    .hiw-steps { gap: 48px; }
    .hiw-step-row {
      grid-template-columns: 1fr;
      gap: 28px;
    }
    .hiw-step-text--left,
    .hiw-step-text--right { padding: 0; order: 0; }
    .hiw-step-visual { order: 1 !important; }
    .hiw-ghost-num { font-size: 56px !important; margin-bottom: -12px !important; }
    .hiw-b-grid { grid-template-columns: repeat(2, 1fr); }
  }

  @media (min-width: 761px) and (max-width: 1024px) {
    .hiw-step-text--left  { padding: 0 24px 0 0; }
    .hiw-step-text--right { padding: 0 0 0 24px; }
    .hiw-b-grid { grid-template-columns: repeat(2, 1fr); }
  }
`;

// ─── Phone frame ──────────────────────────────────────────────────────────────

const FRAME_W = 224;
const FRAME_H = 485;

function PhoneShell({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      width: FRAME_W, margin: '0 auto',
      borderRadius: 36, border: '8px solid #1a1a1a',
      boxShadow: '0 24px 64px rgba(0,0,0,0.22), inset 0 0 0 1px rgba(255,255,255,0.06)',
      overflow: 'hidden', background: '#1a1a1a',
    }}>
      {children}
    </div>
  );
}

/** Screenshot frame — steps 1 & 2 */
function ScreenshotFrame({ src, alt }: { src: string; alt: string }) {
  return (
    <PhoneShell>
      <img
        src={`${src}@1x.png`}
        srcSet={`${src}@1x.png 1x, ${src}@2x.png 2x`}
        alt={alt}
        width={FRAME_W}
        height={FRAME_H}
        style={{ width: '100%', display: 'block' }}
      />
    </PhoneShell>
  );
}

/** Live iframe frame — steps 3 & 4 */
function LiveFrame({ url, label }: { url: string | null; label: string }) {
  const PHONE_W = 390;
  const scale = FRAME_W / PHONE_W;
  // Make iframe very tall so content never scrolls (scrollbar would shift content ~15px)
  const IFRAME_H = 2400;

  return (
    <PhoneShell>
      <div style={{ width: FRAME_W, height: FRAME_H, overflow: 'hidden', position: 'relative', background: '#F9F5EE' }}>
        {url ? (
          <iframe
            src={url}
            title={label}
            style={{
              width: PHONE_W,
              height: IFRAME_H,
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
              border: 'none',
              pointerEvents: 'none',
              display: 'block',
            }}
          />
        ) : (
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            height: '100%',
            fontFamily: "'Outfit', sans-serif", fontSize: 11, color: '#B09878',
          }}>Loading…</div>
        )}
      </div>
    </PhoneShell>
  );
}

// ─── Layout helpers ───────────────────────────────────────────────────────────

function StepRow({ n, label, caption, flip, visual }: {
  n: string; label: string; caption: string; flip: boolean; visual: React.ReactNode;
}) {
  return (
    <div className={`hiw-step-row${flip ? ' hiw-step-row--flip' : ''}`}>
      <div className={`hiw-step-text ${flip ? 'hiw-step-text--right' : 'hiw-step-text--left'}`}>
        <div className="hiw-ghost-num" style={{
          fontFamily: "'Cormorant Garamond', serif", fontSize: 80, fontWeight: 300,
          color: 'rgba(210,196,174,0.35)', lineHeight: 1, marginBottom: -20, userSelect: 'none',
        }}>{n}</div>
        <div style={{
          fontFamily: "'Outfit', sans-serif", fontSize: 10, letterSpacing: '0.2em',
          color: '#B09878', textTransform: 'uppercase', marginBottom: 14, fontWeight: 500,
        }}>Step {n}</div>
        <h2 style={{
          fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(26px, 3vw, 40px)',
          fontWeight: 400, color: '#2C2018', lineHeight: 1.2, marginBottom: 16,
        }}>{label}</h2>
        <p style={{
          fontFamily: "'Outfit', sans-serif", fontWeight: 300, fontSize: 16,
          color: '#6B5035', lineHeight: 1.85, maxWidth: 360,
        }}>{caption}</p>
      </div>
      <div className="hiw-step-visual" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {visual}
      </div>
    </div>
  );
}

function Connector() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 40, gap: 8 }}>
      <div style={{ width: 1, height: 40, background: 'linear-gradient(to bottom, transparent, #DDD0BA, transparent)' }} />
      <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 10, color: '#C4A882' }}>↓</div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

const DEMO_PLAN = {
  title: '30-Min Kettlebell + Dumbbell Leg Builder',
  steps: [
    { type: 'work', exercise_id: 'high_knees',       duration_sec: 60, sets: 1, set_rest_sec: 0,  rest_after_sec: 10 },
    { type: 'work', exercise_id: 'bodyweight_squat', duration_sec: 45, sets: 1, set_rest_sec: 0,  rest_after_sec: 10 },
    { type: 'work', exercise_id: 'goblet_squat',     duration_sec: 45, sets: 3, set_rest_sec: 30, rest_after_sec: 60 },
    { type: 'work', exercise_id: 'db_rdl',           duration_sec: 45, sets: 3, set_rest_sec: 30, rest_after_sec: 60 },
    { type: 'work', exercise_id: 'reverse_lunge',    duration_sec: 60, sets: 3, set_rest_sec: 30, rest_after_sec: 60 },
    { type: 'work', exercise_id: 'kb_swing',         duration_sec: 40, sets: 4, set_rest_sec: 20, rest_after_sec: 0  },
  ],
};

export default function HowItWorksProto() {
  const [planUrl, setPlanUrl] = useState<string | null>(null);
  const fetched = useRef(false);

  useEffect(() => {
    if (fetched.current) return;
    fetched.current = true;
    fetch('/api/get-plan-id', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(DEMO_PLAN),
    })
      .then(r => r.json())
      .then(({ id }) => setPlanUrl(`/play?id=${encodeURIComponent(id)}`))
      .catch(() => {});
  }, []);

  const steps: Array<{ n: string; label: string; caption: string; visual: React.ReactNode }> = [
    {
      n: '01',
      label: 'Ask ChatGPT',
      caption: 'Tell ChatGPT what you want — muscles, duration, equipment, intensity. ChatGPT will ask to share your request with promptfit.coach to build the plan. That\'s expected — we only receive your workout description, nothing personal.',
      visual: <ScreenshotFrame src="/hiw-step1-prompt" alt="Typing a workout request into ChatGPT" />,
    },
    {
      n: '02',
      label: 'GPT builds the plan',
      caption: 'ChatGPT generates a full workout and links it directly to PromptFit — one tap to launch.',
      visual: <ScreenshotFrame src="/hiw-step2-reply" alt="ChatGPT responding with workout plan and start link" />,
    },
    {
      n: '03',
      label: 'Review the workout',
      caption: 'See every exercise, set, and duration at a glance. Then hit Start Workout when you\'re ready.',
      visual: <LiveFrame url={planUrl} label="PromptFit workout plan" />,
    },
    {
      n: '04',
      label: 'Move',
      caption: 'Animated exercise demos, precise timers, automatic rest breaks. No login, no app install.',
      visual: <LiveFrame url={planUrl} label="PromptFit workout player" />,
    },
  ];

  return (
    <div style={{ background: '#F9F5EE', minHeight: '100vh', fontFamily: "'Outfit', sans-serif" }}>
      <style>{CSS}</style>

      {/* Proto header */}
      <div style={{ background: '#2C2018', padding: '10px 32px', display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ color: '#C4A882', fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase' }}>Proto</span>
        <span style={{ color: '#6B5035', fontSize: 11 }}>·</span>
        <span style={{ color: '#F9F5EE', fontSize: 11 }}>How It Works — Screenshots + Live renders</span>
      </div>

      <div className="hiw-wrap">

        {/* Section heading */}
        <div style={{ marginBottom: 72, textAlign: 'center' }}>
          <p style={{
            fontFamily: "'Outfit', sans-serif", fontSize: 10, letterSpacing: '0.24em',
            color: '#B09878', textTransform: 'uppercase', marginBottom: 18,
          }}>How it works</p>
          <h1 style={{
            fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(36px, 5vw, 56px)',
            fontWeight: 400, color: '#2C2018', lineHeight: 1.1, marginBottom: 20,
          }}>
            Four steps,<br /><em style={{ color: '#8B6F47' }}>zero friction.</em>
          </h1>
          <p style={{
            fontFamily: "'Outfit', sans-serif", fontWeight: 300, fontSize: 16,
            color: '#8B6F47', lineHeight: 1.8, maxWidth: 460, margin: '0 auto',
          }}>
            You describe. GPT plans. PromptFit plays. No app, no account, no setup.
          </p>
        </div>

        {/* Variant A — alternating rows */}
        <div className="hiw-steps">
          {steps.map((s, i) => (
            <div key={s.n}>
              {i > 0 && <Connector />}
              <StepRow {...s} flip={i % 2 === 1} />
            </div>
          ))}
        </div>

        {/* Variant B — horizontal 4-up */}
        <div style={{ marginTop: 120, paddingTop: 80, borderTop: '1px solid #DDD0BA' }}>
          <p style={{
            fontFamily: "'Outfit', sans-serif", fontSize: 10, letterSpacing: '0.2em',
            color: '#C4A882', textTransform: 'uppercase', marginBottom: 48, textAlign: 'center',
          }}>Variant B — horizontal compact</p>

          <div className="hiw-b-grid">
            {steps.map((s) => (
              <div key={s.n} style={{
                background: '#FDFAF5', border: '1px solid #DDD0BA',
                borderRadius: 20, overflow: 'hidden',
              }}>
                <div style={{ padding: '20px 20px 0', background: '#F3EDE3' }}>{s.visual}</div>
                <div style={{ padding: '16px 20px 20px' }}>
                  <div style={{
                    fontFamily: "'Outfit', sans-serif", fontSize: 9, letterSpacing: '0.2em',
                    color: '#B09878', textTransform: 'uppercase', marginBottom: 5,
                  }}>{s.n}</div>
                  <div style={{
                    fontFamily: "'Cormorant Garamond', serif", fontSize: 18, fontWeight: 500, color: '#2C2018',
                  }}>{s.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
