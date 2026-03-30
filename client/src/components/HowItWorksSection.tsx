/**
 * HowItWorksSection — shared 4-step section used on Home and HowItWorksProto
 */

import React from 'react';
import { CheckCircle2, Dumbbell, Flame, Play } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import SiteLogo from '@/components/SiteLogo';
import { ExerciseAnimation } from '@/components/workout/ExerciseAnimation';
import { ExerciseInfoCard } from '@/components/workout/ExerciseInfoCard';
import { StepProgressBar } from '@/components/workout/StepProgressBar';
import { getExercise } from '@/lib/exercises';
import { muscleKey } from '@/lib/muscleKey';

const CSS = `
  .hiw-steps { display: flex; flex-direction: column; gap: 80px; }
  .hiw-step-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 48px;
    align-items: center;
  }
  .hiw-step-text { display: flex; flex-direction: column; justify-content: center; }
  .hiw-step-text--left  { padding: 0 40px 0 0; }
  .hiw-step-text--right { padding: 0 0 0 40px; }
  .hiw-step-row--flip .hiw-step-visual { order: -1; }

  @media (max-width: 760px) {
    .hiw-steps { gap: 48px; }
    .hiw-step-row { grid-template-columns: 1fr; gap: 28px; }
    .hiw-step-text--left,
    .hiw-step-text--right { padding: 0; order: 0; }
    .hiw-step-visual { order: 1 !important; }
    .hiw-ghost-num { font-size: 56px !important; margin-bottom: -12px !important; }
  }
  @media (min-width: 761px) and (max-width: 1024px) {
    .hiw-step-text--left  { padding: 0 24px 0 0; }
    .hiw-step-text--right { padding: 0 0 0 24px; }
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

function ScreenshotFrame({ src, alt, highlight }: {
  src: string; alt: string;
  highlight?: { top: number; left: number; width: number; height: number; label?: string };
}) {
  return (
    <PhoneShell>
      <div style={{ position: 'relative', lineHeight: 0 }}>
        <picture>
          <source type="image/webp" srcSet={`${src}@1x.webp 1x, ${src}@2x.webp 2x`} />
          <img
            src={`${src}@1x.png`}
            srcSet={`${src}@1x.png 1x, ${src}@2x.png 2x`}
            alt={alt}
            width={FRAME_W}
            height={FRAME_H}
            style={{ width: '100%', display: 'block' }}
          />
        </picture>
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
                fontSize: 9,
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

function ScaledPhone({ children }: { children: React.ReactNode }) {
  return (
    <PhoneShell>
      <div style={{ width: FRAME_W, height: FRAME_H, overflow: 'hidden', position: 'relative' }}>
        <div style={{
          width: PHONE_W, height: PHONE_H,
          transform: `scale(${SCALE})`,
          transformOrigin: 'top left',
          pointerEvents: 'none',
          position: 'absolute', top: 0, left: 0,
        }}>
          {children}
        </div>
      </div>
    </PhoneShell>
  );
}

// ─── Mock data ────────────────────────────────────────────────────────────────

import { SAMPLE_PLAN_STEPS } from '@/lib/samplePlan';
const MOCK_STEPS = SAMPLE_PLAN_STEPS;

// ─── Live screens ─────────────────────────────────────────────────────────────

function PlanOverviewScreen() {
  const { t: tProg } = useTranslation('programs');
  const { t: tp } = useTranslation('player');
  const { t: tc } = useTranslation('common');
  const { t: te } = useTranslation('exercises');
  const totalMin = Math.round(MOCK_STEPS.reduce((acc, s) => acc + s.duration_sec * s.sets + s.set_rest_sec * (s.sets - 1) + s.rest_after_sec, 0) / 60);
  return (
    <div style={{ width: PHONE_W, height: PHONE_H, background: '#F9F5EE', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <header style={{ flexShrink: 0, display: 'flex', alignItems: 'center', padding: '16px 20px 8px' }}>
        <SiteLogo size={40} />
      </header>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 32px', textAlign: 'center', gap: 24, overflow: 'hidden' }}>
        <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(139,111,71,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Dumbbell style={{ width: 40, height: 40, color: '#7A5F3A' }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h2 style={{ fontWeight: 400, fontSize: 32, color: '#2C2018', lineHeight: 1.2, margin: 0 }}>
            {tProg('presets.30-Min Kettlebell + Dumbbell Leg Builder.title', { defaultValue: '30-Min Kettlebell + Dumbbell Leg Builder' })}
          </h2>
          <p style={{ fontWeight: 300, fontSize: 14, color: '#7A5F3A', lineHeight: 1.6, margin: 0, maxWidth: 280 }}>
            {tProg('presets.30-Min Kettlebell + Dumbbell Leg Builder.description', { defaultValue: 'Lower-body strength session using kettlebells and dumbbells.' })}
          </p>
          <p style={{ fontSize: 12, color: '#7D6340', margin: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            {tc('sample.exerciseSummary', { count: MOCK_STEPS.length, min: totalMin })}
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
              <Flame style={{ width: 12, height: 12, color: '#FF6B00' }} />
              <span>{tp('workout.kcal', { kcal: 86 })}</span>
            </span>
          </p>
        </div>
        <button style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '14px 32px', borderRadius: 999, border: 'none',
          background: '#2C2018', color: '#F9F5EE',
          fontWeight: 500, fontSize: 15,
          boxShadow: '0 4px 22px rgba(44,32,24,0.22)',
        }}>
          <Play style={{ width: 20, height: 20, fill: '#F9F5EE' }} />
          {tp('workout.startWorkout')}
        </button>
        <div style={{ width: '100%', maxWidth: 320, textAlign: 'left', borderRadius: 16, background: 'rgba(249,245,238,0.8)', border: '1px solid #DDD0BA', overflow: 'hidden' }}>
          {MOCK_STEPS.map((step, i) => {
            const info = getExercise(step.exercise_id);
            const name = te(`${step.exercise_id}.name`, { defaultValue: info?.name ?? step.exercise_id.replace(/_/g, ' ') });
            const setsLabel = step.sets > 1 ? tp('idle.setsCount', { count: step.sets }) : '';
            const detail = [setsLabel, `${step.duration_sec}s`].filter(Boolean).join(' · ');
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderBottom: i < MOCK_STEPS.length - 1 ? '1px solid #DDD0BA' : 'none' }}>
                <CheckCircle2 style={{ width: 16, height: 16, flexShrink: 0, color: '#567348' }} />
                <span style={{ flex: 1, fontSize: 14, color: '#2C2018' }}>{name}</span>
                <span style={{ fontSize: 12, color: '#7D6340', whiteSpace: 'nowrap' }}>{detail}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function PlayerScreen() {
  const { t: tp } = useTranslation('player');
  const { t: te } = useTranslation('exercises');
  const { t: tc } = useTranslation('common');
  const step = MOCK_STEPS[0];
  const exInfo = getExercise(step.exercise_id);
  const muscles = exInfo?.primary_muscles ?? [];
  const rawTip = exInfo?.pro_tips?.[0];
  const tip = rawTip ? te(`${step.exercise_id}.pro_tips.0`, { defaultValue: rawTip }) : undefined;
  return (
    <div style={{ width: PHONE_W, height: PHONE_H, background: '#F9F5EE', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <header style={{ flexShrink: 0, display: 'flex', alignItems: 'center', padding: '16px 20px 8px' }}>
        <SiteLogo size={40} />
      </header>
      <div style={{ flexShrink: 0, padding: '0 20px 12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
          <span style={{ fontSize: 11, color: '#7D6340' }}>{tp('workout.elapsed', { time: '0:14' })}</span>
          <span style={{ fontSize: 11, color: '#7D6340' }}>{tp('workout.remaining', { time: '22:12' })}</span>
        </div>
        <div style={{ height: 6, borderRadius: 99, background: '#DDD0BA', overflow: 'hidden' }}>
          <div style={{ width: '1%', height: '100%', borderRadius: 99, background: '#7A5F3A' }} />
        </div>
      </div>
      <div style={{ flexShrink: 0, padding: '0 20px 12px' }}>
        <StepProgressBar currentStep={0} totalSteps={MOCK_STEPS.length} />
      </div>
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', padding: '0 20px 12px', gap: 12 }}>
        <div style={{ position: 'relative', flex: 1, minHeight: 0, borderRadius: 24, border: '1px solid #DDD0BA', overflow: 'hidden' }}>
          <ExerciseAnimation exerciseId={step.exercise_id} frameIndex={0} isPlaying={false} style={{ width: '100%', height: '100%' }} />
          {(muscles.length > 0 || tip) && (
            <>
              <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 80, background: 'linear-gradient(to top, rgba(249,245,238,0.88) 0%, transparent 100%)', pointerEvents: 'none', borderRadius: '0 0 24px 24px' }} />
              {tip && <div style={{ position: 'absolute', bottom: 13, left: 14, maxWidth: 'calc(100% - 160px)' }}><span style={{ fontStyle: 'italic', fontSize: 13, color: 'rgba(44,32,24,0.62)' }}>{tip}</span></div>}
              {muscles.length > 0 && (
                <div style={{ position: 'absolute', bottom: 12, right: 14, display: 'flex', gap: 5, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                  {muscles.slice(0, 3).map(m => <span key={m} style={{ fontSize: 10, fontWeight: 500, color: '#2C2018', background: 'rgba(253,250,245,0.72)', border: '1px solid rgba(221,208,186,0.55)', borderRadius: 99, padding: '3px 9px' }}>{tc('muscles.' + muscleKey(m), { defaultValue: m })}</span>)}
                </div>
              )}
            </>
          )}
        </div>
        <ExerciseInfoCard step={step as any} currentSet={1} totalSets={1} timeRemaining={46} totalTime={60} isPlaying={true} canGoPrev={false} canGoNext={true} onPause={() => {}} onPlay={() => {}} onNext={() => {}} onPrev={() => {}} />
      </div>
    </div>
  );
}

// ─── Step row ─────────────────────────────────────────────────────────────────

function StepRow({ n, label, caption, stepLabel, flip, visual }: {
  n: string; label: string; caption: string; stepLabel: string; flip: boolean; visual: React.ReactNode;
}) {
  return (
    <div className={`hiw-step-row${flip ? ' hiw-step-row--flip' : ''}`}>
      <div className={`hiw-step-text ${flip ? 'hiw-step-text--right' : 'hiw-step-text--left'}`}>
        <div aria-hidden="true" className="hiw-ghost-num" style={{ fontSize: 80, fontWeight: 300, color: 'rgba(210,196,174,0.35)', lineHeight: 1, marginBottom: -20, userSelect: 'none' }}>{n}</div>
        <div style={{ fontSize: 10, letterSpacing: '0.2em', color: '#7D6340', textTransform: 'uppercase', marginBottom: 14, fontWeight: 500 }}>{stepLabel}</div>
        <h2 style={{ fontSize: 'clamp(26px, 3vw, 40px)', fontWeight: 400, color: '#2C2018', lineHeight: 1.2, marginBottom: 16 }}>{label}</h2>
        <p style={{ fontWeight: 300, fontSize: 16, color: '#6B5035', lineHeight: 1.85, maxWidth: 360 }}>{caption}</p>
      </div>
      <div className="hiw-step-visual" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {visual}
      </div>
    </div>
  );
}

function Connector() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', height: 40 }}>
      <div style={{ width: 1, height: 40, background: 'linear-gradient(to bottom, transparent, #DDD0BA, transparent)' }} />
    </div>
  );
}

// ─── Steps ────────────────────────────────────────────────────────────────────

// ─── Export ───────────────────────────────────────────────────────────────────

export default function HowItWorksSection() {
  const { t } = useTranslation('home');

  const STEPS = [
    {
      n: '01', label: t('howItWorks.visual1Label'),
      caption: t('howItWorks.visual1Caption'),
      visual: <ScreenshotFrame src="/hiw-step1-prompt" alt="Typing a workout request into ChatGPT" />,
    },
    {
      n: '02', label: t('howItWorks.visual2Label'),
      caption: t('howItWorks.visual2Caption'),
      visual: <ScreenshotFrame src="/hiw-step2-reply" alt="ChatGPT responding with workout plan and start link" highlight={{ top: 301, left: 5, width: 162, height: 22, label: 'Tap to open' }} />,
    },
    {
      n: '03', label: t('howItWorks.visual3Label'),
      caption: t('howItWorks.visual3Caption'),
      visual: <ScaledPhone><PlanOverviewScreen /></ScaledPhone>,
    },
    {
      n: '04', label: t('howItWorks.visual4Label'),
      caption: t('howItWorks.visual4Caption'),
      visual: <ScaledPhone><PlayerScreen /></ScaledPhone>,
    },
  ];

  return (
    <>
      <style>{CSS}</style>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div className="hiw-steps">
          {STEPS.map((s, i) => (
            <React.Fragment key={s.n}>
              {i > 0 && <Connector />}
              <StepRow {...s} stepLabel={t('howItWorks.stepLabel', { n: s.n })} flip={i % 2 === 1} />
            </React.Fragment>
          ))}
        </div>
      </div>
    </>
  );
}
