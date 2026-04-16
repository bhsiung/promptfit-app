/**
 * SampleWorkoutSection — two preset workouts shown side by side.
 *
 * Previous design (3 pills → one detailed card, split into left meta + right
 * hero/list) felt redundant because both columns described the same workout.
 * New design: two full, equal-weight cards — hero image + title + exercise
 * list + Try button — so the user immediately sees variety. Cards stack on
 * mobile.
 */

import { useCallback, useState } from 'react';
import { useLocation } from 'wouter';
import { CheckCircle2, Loader2, Play, ArrowRight } from 'lucide-react';
import { PRESET_WORKOUTS, getProgramCardImage, type PresetWorkout } from '@/lib/presetWorkouts';
import { useTranslation } from 'react-i18next';
import { useLocalePath } from '@/contexts/LangContext';
import { getExercise } from '@/lib/exercises';
import { track } from '@/lib/analytics';

// Two hand-picked sample workouts — one bodyweight quick-hit, one core focus.
// The first one matches the top of the Programs page so we're promoting the
// same hero workout the user would encounter if they browsed.
const SAMPLE_TITLES = ['15-Min Bodyweight Burn', '20-Min Core Blaster'];
const HOME_PRESETS = SAMPLE_TITLES.map((title) =>
  PRESET_WORKOUTS.find((w) => w.title === title),
).filter((w): w is PresetWorkout => !!w);

const CSS = `
  .sample-section {
    padding: 96px 64px;
    background: #F9F5EE;
    border-top: 1px solid #DDD0BA;
  }
  .sample-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 32px;
    max-width: 960px;
    margin: 0 auto;
    align-items: stretch;
  }
  .sample-card {
    background: #FDFAF5;
    border: 1px solid #DDD0BA;
    border-radius: 20px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  .sample-card-body {
    display: flex;
    flex-direction: column;
    flex: 1;
  }
  @media (max-width: 760px) {
    .sample-section { padding: 64px 24px; }
    .sample-grid { grid-template-columns: 1fr; gap: 24px; }
  }
`;

function computeTotalMin(steps: PresetWorkout['steps']): number {
  return Math.round(
    steps.reduce(
      (acc, s) =>
        acc + s.duration_sec * s.sets + s.set_rest_sec * (s.sets - 1) + s.rest_after_sec,
      0,
    ) / 60,
  );
}

type SampleCardProps = {
  preset: PresetWorkout;
  onTry: (preset: PresetWorkout) => void;
  loadingTitle: string | null;
  t: (key: string) => string;
  tExercises: (key: string, opts?: { defaultValue?: string }) => string;
  tPrograms: (key: string, opts?: { defaultValue?: string }) => string;
  tc: (key: string, opts?: Record<string, unknown>) => string;
};

function SampleCard({ preset, onTry, loadingTitle, t, tExercises, tPrograms, tc }: SampleCardProps) {
  const totalMin = computeTotalMin(preset.steps);
  const title = preset.title
    ? tPrograms(`presets.${preset.title}.title`, { defaultValue: preset.title })
    : '';
  const img = getProgramCardImage(preset);
  const isLoading = loadingTitle === preset.title;

  return (
    <article className="sample-card">
      {/* Hero image */}
      <div style={{ aspectRatio: '16/9', overflow: 'hidden', position: 'relative' }}>
        <img
          src={img.src1x}
          srcSet={`${img.src1x} 1x, ${img.src2x} 2x`}
          alt={title}
          width={456}
          height={257}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to bottom, transparent 40%, rgba(44,32,24,0.4) 100%)',
        }} />
      </div>

      <div className="sample-card-body">
        {/* Title + meta */}
        <div style={{ padding: '24px 24px 16px' }}>
          <h3 style={{
            fontSize: 20, fontWeight: 400, color: '#2C2018', margin: '0 0 4px',
          }}>{title}</h3>
          <p style={{ fontSize: 12, color: '#7D6340', margin: 0 }}>
            {tc('sample.exerciseSummary', { count: preset.steps.length, min: totalMin })}
          </p>
        </div>

        {/* Exercise list */}
        <div style={{ borderTop: '1px solid #EDE4D4', flex: 1 }}>
          {preset.steps.map((step, i) => {
            const info = getExercise(step.exercise_id);
            const name = tExercises(`${step.exercise_id}.name`, {
              defaultValue: info?.name ?? step.exercise_id.replace(/_/g, ' '),
            });
            const detail = step.sets > 1
              ? `${step.sets} sets · ${step.duration_sec}s`
              : `${step.duration_sec}s`;
            return (
              <div key={`${preset.tag}-${i}`} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '11px 24px',
                borderBottom: i < preset.steps.length - 1 ? '1px solid #EDE4D4' : 'none',
              }}>
                <CheckCircle2 style={{ width: 15, height: 15, flexShrink: 0, color: '#567348' }} />
                <span style={{ flex: 1, fontSize: 14, color: '#2C2018' }}>{name}</span>
                <span style={{ fontSize: 12, color: '#7D6340', whiteSpace: 'nowrap' }}>{detail}</span>
              </div>
            );
          })}
        </div>

        {/* CTA */}
        <div style={{ padding: '16px 24px 20px' }}>
          <button
            onClick={() => onTry(preset)}
            disabled={isLoading}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
              gap: 8, padding: '13px 24px', borderRadius: 12, border: 'none',
              background: '#2C2018', color: '#F9F5EE',
              fontWeight: 500, fontSize: 14,
              boxShadow: '0 4px 22px rgba(44,32,24,0.22)',
              cursor: isLoading ? 'default' : 'pointer',
              opacity: isLoading ? 0.7 : 1, transition: 'opacity .2s',
            }}
          >
            {isLoading
              ? <Loader2 style={{ width: 16, height: 16 }} className="animate-spin" />
              : <Play style={{ width: 16, height: 16, fill: '#F9F5EE' }} />}
            {isLoading ? t('sample.loading') : t('sample.cta')}
          </button>
        </div>
      </div>
    </article>
  );
}

export default function SampleWorkoutSection() {
  const { t } = useTranslation('home');
  const { t: tc } = useTranslation('common');
  const { t: tExercises } = useTranslation('exercises');
  const { t: tPrograms } = useTranslation('programs');
  const lp = useLocalePath();
  const [, navigate] = useLocation();
  const [loadingTitle, setLoadingTitle] = useState<string | null>(null);

  const handleTry = useCallback(async (preset: PresetWorkout) => {
    if (loadingTitle) return;
    track('cta_preset_workout_click', { title: preset.title ?? '' });
    setLoadingTitle(preset.title ?? '');
    try {
      const res = await fetch('/api/get-plan-id', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: preset.title,
          description: preset.description,
          steps: preset.steps,
        }),
      });
      if (res.ok) {
        const { id } = await res.json();
        navigate(`/train?id=${encodeURIComponent(id)}`);
      }
    } finally {
      setLoadingTitle(null);
    }
  }, [loadingTitle, navigate]);

  return (
    <>
      <style>{CSS}</style>
      <div className="sample-section">
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <p style={{
            fontSize: 10, letterSpacing: '0.24em',
            color: '#7D6340', textTransform: 'uppercase', marginBottom: 18,
          }}>{t('sample.label')}</p>
          <h2 style={{
            fontSize: 'clamp(32px, 4vw, 48px)',
            fontWeight: 400, color: '#2C2018', lineHeight: 1.1, marginBottom: 16,
          }}>
            {t('sample.heading')}
          </h2>
          <p style={{
            fontWeight: 300, fontSize: 16,
            color: '#7A5F3A', lineHeight: 1.7, maxWidth: 460, margin: '0 auto 20px',
          }}>
            {t('sample.description')}
          </p>
          <a
            href={lp('/programs')}
            onClick={() => track('preset_see_all_click')}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '8px 16px', borderRadius: 999,
              fontSize: 13, fontWeight: 500,
              color: '#8B6F47', textDecoration: 'none',
            }}
          >
            {t('sample.seeAll')}<ArrowRight style={{ width: 14, height: 14 }} />
          </a>
        </div>

        <div className="sample-grid">
          {HOME_PRESETS.map((preset) => (
            <SampleCard
              key={preset.tag}
              preset={preset}
              onTry={handleTry}
              loadingTitle={loadingTitle}
              t={t}
              tExercises={tExercises}
              tPrograms={tPrograms}
              tc={tc}
            />
          ))}
        </div>

        <p style={{
          textAlign: 'center',
          fontWeight: 300, fontSize: 12,
          color: '#7D6340', marginTop: 24, lineHeight: 1.6,
          maxWidth: 520, marginLeft: 'auto', marginRight: 'auto',
        }}>
          {t('sample.disclaimer')}
        </p>
      </div>
    </>
  );
}
