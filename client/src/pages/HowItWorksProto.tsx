/**
 * HowItWorksProto — Step-by-step "How it works" section with real phone screenshots
 * Prototype for embedding into the home page
 * Route: /proto/how-it-works
 */

import React from 'react';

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

// ─── Phone frame with real screenshot ─────────────────────────────────────────

function PhoneFrame({ src, alt }: { src: string; alt: string }) {
  const src1x = src.replace('.png', '@1x.png');
  const src2x = src.replace('.png', '@2x.png');
  return (
    <div style={{
      width: '100%', maxWidth: 240, margin: '0 auto',
      borderRadius: 36, border: '8px solid #1a1a1a',
      boxShadow: '0 24px 64px rgba(0,0,0,0.22), inset 0 0 0 1px rgba(255,255,255,0.06)',
      overflow: 'hidden', background: '#1a1a1a',
      position: 'relative',
    }}>
      {/* Notch */}
      <div style={{
        position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)',
        width: 80, height: 22, background: '#1a1a1a', borderRadius: '0 0 14px 14px',
        zIndex: 2,
      }} />
      <img
        src={src1x}
        srcSet={`${src1x} 1x, ${src2x} 2x`}
        alt={alt}
        width={240}
        style={{ width: '100%', display: 'block', aspectRatio: '9/19.5', objectFit: 'cover', objectPosition: 'top' }}
      />
    </div>
  );
}

// ─── Layout helpers ───────────────────────────────────────────────────────────

function StepRow({ n, label, caption, flip, src, alt }: {
  n: string; label: string; caption: string; flip: boolean; src: string; alt: string;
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
        <PhoneFrame src={src} alt={alt} />
      </div>
    </div>
  );
}

function Connector() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 40, gap: 8 }}>
      <div style={{ width: 1, height: 40, background: 'linear-gradient(to bottom, transparent, #DDD0BA, transparent)' }} />
      <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 10, color: '#C4A882', letterSpacing: '0.1em' }}>↓</div>
    </div>
  );
}

// ─── Steps data ───────────────────────────────────────────────────────────────

const STEPS = [
  {
    n: '01',
    label: 'Ask ChatGPT',
    caption: 'Tell ChatGPT what you want — muscles, duration, equipment, intensity. ChatGPT will ask to share your request with promptfit.coach to build the plan. That\'s expected — we only receive your workout description, nothing personal.',
    src: '/hiw-step1-prompt.png',
    alt: 'Typing a workout request into ChatGPT',
  },
  {
    n: '02',
    label: 'GPT builds the plan',
    caption: 'ChatGPT generates a full workout and links it directly to PromptFit — one tap to launch.',
    src: '/hiw-step2-reply.png',
    alt: 'ChatGPT responding with workout plan and start link',
  },
  {
    n: '03',
    label: 'Review the workout',
    caption: 'See every exercise, set, and duration at a glance. Then hit Start Workout when you\'re ready.',
    src: '/hiw-step3-plan.png',
    alt: 'PromptFit showing the generated workout plan',
  },
  {
    n: '04',
    label: 'Move',
    caption: 'Animated exercise demos, precise timers, automatic rest breaks. No login, no app install.',
    src: '/hiw-step4-player.png',
    alt: 'PromptFit player running a High Knees exercise',
  },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function HowItWorksProto() {
  return (
    <div style={{ background: '#F9F5EE', minHeight: '100vh', fontFamily: "'Outfit', sans-serif" }}>
      <style>{CSS}</style>

      {/* Proto header */}
      <div style={{
        background: '#2C2018', padding: '10px 32px',
        display: 'flex', alignItems: 'center', gap: 12,
      }}>
        <span style={{ color: '#C4A882', fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase' }}>Proto</span>
        <span style={{ color: '#6B5035', fontSize: 11 }}>·</span>
        <span style={{ color: '#F9F5EE', fontSize: 11 }}>How It Works — Real phone screenshots</span>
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
          {STEPS.map((s, i) => (
            <React.Fragment key={s.n}>
              {i > 0 && <Connector />}
              <StepRow {...s} flip={i % 2 === 1} />
            </React.Fragment>
          ))}
        </div>

        {/* Variant B — horizontal 4-up */}
        <div style={{ marginTop: 120, paddingTop: 80, borderTop: '1px solid #DDD0BA' }}>
          <p style={{
            fontFamily: "'Outfit', sans-serif", fontSize: 10, letterSpacing: '0.2em',
            color: '#C4A882', textTransform: 'uppercase', marginBottom: 48, textAlign: 'center',
          }}>Variant B — horizontal compact</p>

          <div className="hiw-b-grid">
            {STEPS.map((s) => (
              <div key={s.n} style={{
                background: '#FDFAF5', border: '1px solid #DDD0BA',
                borderRadius: 20, overflow: 'hidden',
              }}>
                <div style={{ padding: '20px 20px 0', background: '#F3EDE3' }}>
                  <PhoneFrame src={s.src} alt={s.alt} />
                </div>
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
