/**
 * HowItWorksProto — Step-by-step "How it works" section
 * Steps 1-2: real phone screenshots (ChatGPT UI)
 * Steps 3-4: actual Player components rendered at phone scale (auto-updates with UI changes)
 * Route: /proto/how-it-works
 */

import React from 'react';
import { CheckCircle2, Dumbbell, Flame, Play } from 'lucide-react';
import SiteLogo from '@/components/SiteLogo';
import { ExerciseAnimation } from '@/components/workout/ExerciseAnimation';
import { ExerciseInfoCard } from '@/components/workout/ExerciseInfoCard';
import { StepProgressBar } from '@/components/workout/StepProgressBar';
import { getExercise } from '@/lib/exercises';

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

// ─── Phone dimensions ─────────────────────────────────────────────────────────

const FRAME_W = 224;
const FRAME_H = 485;
const PHONE_W = 390;
const PHONE_H = 844;
const SCALE = FRAME_W / PHONE_W;

// ─── Phone shell ──────────────────────────────────────────────────────────────

function PhoneShell({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      boxSizing: 'content-box',
      width: FRAME_W, margin: '0 auto',
      borderRadius: 36, border: '8px solid #1a1a1a',
      outline: '1px solid rgba(255,255,255,0.06)',
      boxShadow: '0 24px 64px rgba(0,0,0,0.22)',
      overflow: 'hidden', background: '#1a1a1a',
    }}>
      {children}
    </div>
  );
}

/** Screenshot frame — steps 1 & 2 */
function ScreenshotFrame({ src, alt, highlight }: {
  src: string; alt: string;
  highlight?: { top: number; left: number; width: number; height: number; label?: string };
}) {
  return (
    <PhoneShell>
      <div style={{ position: 'relative', lineHeight: 0 }}>
        <img
          src={`${src}@1x.png`}
          srcSet={`${src}@1x.png 1x, ${src}@2x.png 2x`}
          alt={alt}
          width={FRAME_W}
          height={FRAME_H}
          style={{ width: '100%', display: 'block' }}
        />
        {highlight && (
          <div style={{
            position: 'absolute',
            top: highlight.top, left: highlight.left,
            width: highlight.width, height: highlight.height,
            borderRadius: 6,
            border: '2px solid #C04A35',
            boxShadow: '0 0 0 3px rgba(192,74,53,0.25)',
            pointerEvents: 'none',
          }}>
            {highlight.label && (
              <span style={{
                position: 'absolute', top: -10, right: 0,
                fontFamily: "'Outfit', sans-serif", fontSize: 9,
                fontWeight: 600, color: '#C04A35', whiteSpace: 'nowrap',
                letterSpacing: '0.05em', textTransform: 'uppercase',
              }}>{highlight.label}</span>
            )}
          </div>
        )}
      </div>
    </PhoneShell>
  );
}

/** Scaled component frame — steps 3 & 4 */
function ScaledPhone({ children }: { children: React.ReactNode }) {
  return (
    <PhoneShell>
      <div style={{ width: FRAME_W, height: FRAME_H, overflow: 'hidden', position: 'relative' }}>
        <div style={{
          width: PHONE_W,
          height: PHONE_H,
          transform: `scale(${SCALE})`,
          transformOrigin: 'top left',
          pointerEvents: 'none',
          position: 'absolute',
          top: 0,
          left: 0,
        }}>
          {children}
        </div>
      </div>
    </PhoneShell>
  );
}

// ─── Mock data ────────────────────────────────────────────────────────────────

const MOCK_STEPS = [
  { type: 'work' as const, exercise_id: 'high_knees',       duration_sec: 60, sets: 1, set_rest_sec: 0,  rest_after_sec: 10, reps: undefined },
  { type: 'work' as const, exercise_id: 'bodyweight_squat', duration_sec: 45, sets: 1, set_rest_sec: 0,  rest_after_sec: 10, reps: undefined },
  { type: 'work' as const, exercise_id: 'goblet_squat',     duration_sec: 45, sets: 3, set_rest_sec: 30, rest_after_sec: 60, reps: undefined },
  { type: 'work' as const, exercise_id: 'db_rdl',           duration_sec: 45, sets: 3, set_rest_sec: 30, rest_after_sec: 60, reps: undefined },
  { type: 'work' as const, exercise_id: 'reverse_lunge',    duration_sec: 60, sets: 3, set_rest_sec: 30, rest_after_sec: 60, reps: undefined },
  { type: 'work' as const, exercise_id: 'kb_swing',         duration_sec: 40, sets: 4, set_rest_sec: 20, rest_after_sec: 0,  reps: undefined },
];

const MOCK_PLAN = {
  title: '30-Min Kettlebell + Dumbbell Leg Builder',
  description: 'Lower-body strength session using kettlebells and dumbbells. Focus on quads, glutes, hamstrings, and calves.',
  steps: MOCK_STEPS,
};

// ─── Live screens ─────────────────────────────────────────────────────────────

function PlanOverviewScreen() {
  const totalSteps = MOCK_STEPS.length;
  const totalMin = Math.round(MOCK_STEPS.reduce((acc, s) => acc + s.duration_sec * s.sets + s.set_rest_sec * (s.sets - 1) + s.rest_after_sec, 0) / 60);

  return (
    <div style={{ width: PHONE_W, height: PHONE_H, background: '#F9F5EE', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <header style={{ flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px 8px' }}>
        <SiteLogo size={40} />
      </header>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 32px', textAlign: 'center', gap: 24, overflow: 'hidden' }}>
        <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(139,111,71,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Dumbbell style={{ width: 40, height: 40, color: '#8B6F47' }} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: 400, fontSize: 32, color: '#2C2018', lineHeight: 1.2, margin: 0 }}>
            {MOCK_PLAN.title}
          </h2>
          <p style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 300, fontSize: 14, color: '#8B6F47', lineHeight: 1.6, margin: 0, maxWidth: 280 }}>
            {MOCK_PLAN.description}
          </p>
          <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 12, color: '#B09878', margin: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            {totalSteps} exercises · ~{totalMin} min
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
              <Flame style={{ width: 12, height: 12, color: '#FF6B00' }} />
              <span>~86 kcal</span>
            </span>
          </p>
        </div>

        <button style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '14px 32px', borderRadius: 999, border: 'none',
          background: '#2C2018', color: '#F9F5EE',
          fontFamily: "'Outfit', sans-serif", fontWeight: 500, fontSize: 15,
          boxShadow: '0 4px 22px rgba(44,32,24,0.22)',
        }}>
          <Play style={{ width: 20, height: 20, fill: '#F9F5EE' }} />
          Start Workout
        </button>

        <div style={{
          width: '100%', maxWidth: 320, textAlign: 'left',
          borderRadius: 16, background: 'rgba(249,245,238,0.8)',
          border: '1px solid #DDD0BA', overflow: 'hidden',
        }}>
          {MOCK_STEPS.map((step, i) => {
            const info = getExercise(step.exercise_id);
            const name = info?.name ?? step.exercise_id.replace(/_/g, ' ');
            const detail = step.sets > 1 ? `${step.sets} sets · ${step.duration_sec}s` : `${step.duration_sec}s`;
            return (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '12px 16px',
                borderBottom: i < MOCK_STEPS.length - 1 ? '1px solid #DDD0BA' : 'none',
              }}>
                <CheckCircle2 style={{ width: 16, height: 16, flexShrink: 0, color: '#7A9070' }} />
                <span style={{ flex: 1, fontFamily: "'Outfit', sans-serif", fontSize: 14, color: '#2C2018' }}>{name}</span>
                <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 12, color: '#B09878', whiteSpace: 'nowrap' }}>{detail}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function PlayerScreen() {
  const step = MOCK_STEPS[0]; // high_knees
  const exInfo = getExercise(step.exercise_id);
  const muscles = exInfo?.primary_muscles ?? [];
  const tip = exInfo?.pro_tips?.[0];

  return (
    <div style={{ width: PHONE_W, height: PHONE_H, background: '#F9F5EE', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Header */}
      <header style={{ flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px 8px' }}>
        <SiteLogo size={40} />
      </header>

      {/* Workout progress bar */}
      <div style={{ flexShrink: 0, padding: '0 20px 12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
          <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, color: '#B09878' }}>0:14 elapsed</span>
          <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, color: '#B09878' }}>~22:12 left</span>
        </div>
        <div style={{ height: 6, borderRadius: 99, background: '#DDD0BA', overflow: 'hidden' }}>
          <div style={{ width: '1%', height: '100%', borderRadius: 99, background: '#8B6F47' }} />
        </div>
      </div>

      {/* Step dots */}
      <div style={{ flexShrink: 0, padding: '0 20px 12px' }}>
        <StepProgressBar currentStep={0} totalSteps={MOCK_STEPS.length} />
      </div>

      {/* Animation + info card */}
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', padding: '0 20px 12px', gap: 12 }}>
        <div style={{ position: 'relative', flex: 1, minHeight: 0, borderRadius: 24, border: '1px solid #DDD0BA', overflow: 'hidden' }}>
          <ExerciseAnimation
            exerciseId={step.exercise_id}
            frameIndex={0}
            isPlaying={false}
            style={{ width: '100%', height: '100%' }}
          />
          {(muscles.length > 0 || tip) && (
            <>
              <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 80, background: 'linear-gradient(to top, rgba(249,245,238,0.88) 0%, transparent 100%)', pointerEvents: 'none', borderRadius: '0 0 24px 24px' }} />
              {tip && (
                <div style={{ position: 'absolute', bottom: 13, left: 14, maxWidth: 'calc(100% - 160px)' }}>
                  <span style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: 'italic', fontSize: 13, color: 'rgba(44,32,24,0.62)' }}>{tip}</span>
                </div>
              )}
              {muscles.length > 0 && (
                <div style={{ position: 'absolute', bottom: 12, right: 14, display: 'flex', gap: 5, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                  {muscles.slice(0, 3).map(m => (
                    <span key={m} style={{ fontFamily: "'Outfit', sans-serif", fontSize: 10, fontWeight: 500, color: '#2C2018', background: 'rgba(253,250,245,0.72)', border: '1px solid rgba(221,208,186,0.55)', borderRadius: 99, padding: '3px 9px' }}>{m}</span>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        <ExerciseInfoCard
          step={step as any}
          currentSet={1}
          totalSets={1}
          timeRemaining={46}
          totalTime={60}
          isPlaying={true}
          canGoPrev={false}
          canGoNext={true}
          onPause={() => {}}
          onPlay={() => {}}
          onNext={() => {}}
          onPrev={() => {}}
        />
      </div>
    </div>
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
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 40 }}>
      <div style={{ width: 1, height: 40, background: 'linear-gradient(to bottom, transparent, #DDD0BA, transparent)' }} />
    </div>
  );
}

// ─── Steps data ───────────────────────────────────────────────────────────────

const STEPS = [
  {
    n: '01', label: 'Ask ChatGPT',
    caption: 'Tell ChatGPT what you want — muscles, duration, equipment, intensity. ChatGPT will ask to share your request with promptfit.coach to build the plan. That\'s expected — we only receive your workout description, nothing personal.',
    visual: <ScreenshotFrame src="/hiw-step1-prompt" alt="Typing a workout request into ChatGPT" />,
  },
  {
    n: '02', label: 'GPT builds the plan',
    caption: 'ChatGPT generates a full workout and links it directly to PromptFit — one tap to launch.',
    visual: <ScreenshotFrame src="/hiw-step2-reply" alt="ChatGPT responding with workout plan and start link" highlight={{ top: 301, left: 5, width: 162, height: 22, label: 'Tap to open' }} />,
  },
  {
    n: '03', label: 'Review the workout',
    caption: 'See every exercise, set, and duration at a glance. Then hit Start Workout when you\'re ready.',
    visual: <ScaledPhone><PlanOverviewScreen /></ScaledPhone>,
  },
  {
    n: '04', label: 'Move',
    caption: 'Animated exercise demos, precise timers, automatic rest breaks. No login, no app install.',
    visual: <ScaledPhone><PlayerScreen /></ScaledPhone>,
  },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function HowItWorksProto() {
  return (
    <div style={{ background: '#F9F5EE', minHeight: '100vh', fontFamily: "'Outfit', sans-serif" }}>
      <style>{CSS}</style>

      <div style={{ background: '#2C2018', padding: '10px 32px', display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ color: '#C4A882', fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase' }}>Proto</span>
        <span style={{ color: '#6B5035', fontSize: 11 }}>·</span>
        <span style={{ color: '#F9F5EE', fontSize: 11 }}>How It Works — Screenshots + Live component renders</span>
      </div>

      <div className="hiw-wrap">
        <div style={{ marginBottom: 72, textAlign: 'center' }}>
          <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 10, letterSpacing: '0.24em', color: '#B09878', textTransform: 'uppercase', marginBottom: 18 }}>How it works</p>
          <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(36px, 5vw, 56px)', fontWeight: 400, color: '#2C2018', lineHeight: 1.1, marginBottom: 20 }}>
            Four steps,<br /><em style={{ color: '#8B6F47' }}>zero friction.</em>
          </h1>
          <p style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 300, fontSize: 16, color: '#8B6F47', lineHeight: 1.8, maxWidth: 460, margin: '0 auto' }}>
            You describe. GPT plans. PromptFit plays. No app, no account, no setup.
          </p>
        </div>

        <div className="hiw-steps">
          {STEPS.map((s, i) => (
            <React.Fragment key={s.n}>
              {i > 0 && <Connector />}
              <StepRow {...s} flip={i % 2 === 1} />
            </React.Fragment>
          ))}
        </div>

        <div style={{ marginTop: 120, paddingTop: 80, borderTop: '1px solid #DDD0BA' }}>
          <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 10, letterSpacing: '0.2em', color: '#C4A882', textTransform: 'uppercase', marginBottom: 48, textAlign: 'center' }}>Variant B — horizontal compact</p>
          <div className="hiw-b-grid">
            {STEPS.map((s) => (
              <div key={s.n} style={{ background: '#FDFAF5', border: '1px solid #DDD0BA', borderRadius: 20, overflow: 'hidden' }}>
                <div style={{ padding: '20px 20px 0', background: '#F3EDE3' }}>{s.visual}</div>
                <div style={{ padding: '16px 20px 20px' }}>
                  <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 9, letterSpacing: '0.2em', color: '#B09878', textTransform: 'uppercase', marginBottom: 5 }}>{s.n}</div>
                  <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 18, fontWeight: 500, color: '#2C2018' }}>{s.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
