/**
 * SampleWorkoutSection — Multi-workout picker with 4 preset workouts
 * On-site conversion path: try a workout without ChatGPT
 */

import { useState, useCallback } from 'react';
import { useLocation } from 'wouter';
import { CheckCircle2, Loader2, Play, Dumbbell, Clock, Gauge, ArrowRight } from 'lucide-react';
import { PRESET_WORKOUTS, getProgramCardImage, type PresetWorkout } from '@/lib/presetWorkouts';
import { useTranslation } from 'react-i18next';
import { useLocalePath } from '@/contexts/LangContext';

// Show only the original 3 presets on homepage
const HOME_PRESETS = PRESET_WORKOUTS.filter(w =>
  ['15-Min Bodyweight Burn', '20-Min Core Blaster', '30-Min Kettlebell + Dumbbell Leg Builder'].includes(w.title!)
);
import { getExercise } from '@/lib/exercises';
import { track } from '@/lib/analytics';

const CSS = `
  .sample-section {
    padding: 96px 64px;
    background: #F9F5EE;
    border-top: 1px solid #DDD0BA;
  }
  .sample-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 48px;
    max-width: 960px;
    margin: 0 auto;
    align-items: start;
  }
  .preset-pills {
    display: flex;
    gap: 8px;
    justify-content: center;
    flex-wrap: wrap;
    margin-bottom: 48px;
  }
  .preset-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 16px;
    border-radius: 999px;
    border: 1px solid #DDD0BA;
    background: #F3EDE3;
    color: #7D6340;
    
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: background .2s, color .2s, border-color .2s;
    white-space: nowrap;
  }
  .preset-pill:hover {
    background: #EDE4D4;
  }
  .preset-pill[data-active="true"] {
    background: #2C2018;
    color: #F9F5EE;
    border-color: #2C2018;
  }
  .info-chip {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 4px 10px;
    border-radius: 999px;
    background: #F3EDE3;
    
    font-size: 12px;
    color: #7D6340;
  }
  @media (max-width: 760px) {
    .sample-section { padding: 64px 24px; }
    .sample-grid { grid-template-columns: 1fr; gap: 32px; }
    .preset-pills {
      justify-content: flex-start;
      overflow-x: auto;
      flex-wrap: nowrap;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: none;
      padding-bottom: 4px;
    }
    .preset-pills::-webkit-scrollbar { display: none; }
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

/** Map raw equipment strings from preset data to common.json translation keys */
function equipmentKey(raw: string): string {
  const map: Record<string, string> = {
    'None': 'none',
    'Dumbbells': 'dumbbell',
    'Kettlebell + Dumbbell': 'kettlebellDumbbell',
  };
  return map[raw] ?? raw.toLowerCase();
}

/** Map raw duration strings from preset data to programs.json translation keys */
function durationKey(raw: string): string {
  const map: Record<string, string> = {
    '10 min': 'duration.10min',
    '12 min': 'duration.12min',
    '15 min': 'duration.15min',
    '20 min': 'duration.20min',
    '25 min': 'duration.25min',
    '30 min': 'duration.30min',
  };
  return map[raw] ?? raw;
}

export default function SampleWorkoutSection() {
  const { t } = useTranslation('home');
  const { t: tc } = useTranslation('common');
  const { t: tExercises } = useTranslation('exercises');
  const { t: tPrograms } = useTranslation('programs');
  const lp = useLocalePath();
  const [, navigate] = useLocation();
  const [loading, setLoading] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(0);

  const selected = HOME_PRESETS[selectedIdx];
  const totalMin = computeTotalMin(selected.steps);
  const presetTitle = selected.title ? tPrograms(`presets.${selected.title}.title`, { defaultValue: selected.title }) : '';
  const presetDesc = selected.title ? tPrograms(`presets.${selected.title}.description`, { defaultValue: selected.description ?? '' }) : (selected.description ?? '');

  const handleTabSwitch = useCallback((idx: number) => {
    setSelectedIdx(idx);
    track('preset_tab_switch', { tag: HOME_PRESETS[idx].tag });
  }, []);

  const handleTry = useCallback(async () => {
    if (loading) return;
    track('cta_preset_workout_click', { title: selected.title ?? '' });
    setLoading(true);
    try {
      const res = await fetch('/api/get-plan-id', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: selected.title,
          description: selected.description,
          steps: selected.steps,
        }),
      });
      if (res.ok) {
        const { id } = await res.json();
        navigate(`/play?id=${encodeURIComponent(id)}`);
      }
    } finally {
      setLoading(false);
    }
  }, [loading, navigate, selected]);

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
            color: '#7A5F3A', lineHeight: 1.7, maxWidth: 460, margin: '0 auto',
          }}>
            {t('sample.description')}
          </p>
        </div>

        {/* Preset pills + See all link */}
        <div className="preset-pills">
          {HOME_PRESETS.map((w, i) => (
            <button
              key={w.tag}
              className="preset-pill"
              data-active={i === selectedIdx}
              onClick={() => handleTabSwitch(i)}
            >
              <span>{w.tag}</span>
              <span style={{ opacity: 0.7 }}>·</span>
              <span>{tPrograms(durationKey(w.duration), { defaultValue: w.duration })}</span>
            </button>
          ))}
          <a
            href={lp('/programs')}
            onClick={() => track('preset_see_all_click')}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 4,
              padding: '8px 16px', borderRadius: 999,
              fontSize: 13, fontWeight: 500,
              color: '#8B6F47', textDecoration: 'none',
              transition: 'color .2s',
            }}
          ><ArrowRight style={{ width: 14, height: 14 }} />{t('sample.seeAll')}</a>
        </div>

        <div className="sample-grid">
          {/* Left — workout info */}
          <div>
            <div style={{
              background: '#FDFAF5', border: '1px solid #DDD0BA',
              borderRadius: 20, padding: 28,
            }}>
              <h3 style={{
                fontSize: 22,
                fontWeight: 400, color: '#2C2018', marginBottom: 8, marginTop: 0,
              }}>{presetTitle}</h3>
              <p style={{
                fontSize: 14,
                fontWeight: 300, color: '#7D6340', lineHeight: 1.6,
                marginBottom: 18, marginTop: 0,
              }}>{presetDesc}</p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <span className="info-chip">
                  <Clock style={{ width: 12, height: 12 }} />
                  {tPrograms(durationKey(selected.duration), { defaultValue: selected.duration })}
                </span>
                <span className="info-chip">
                  <Dumbbell style={{ width: 12, height: 12 }} />
                  {tc('equipment.' + equipmentKey(selected.equipment), { defaultValue: selected.equipment })}
                </span>
                <span className="info-chip">
                  <Gauge style={{ width: 12, height: 12 }} />
                  {tc('difficulty.' + selected.difficulty.toLowerCase(), { defaultValue: selected.difficulty })}
                </span>
              </div>
            </div>
            <p style={{
              fontWeight: 300, fontSize: 12,
              color: '#7D6340', marginTop: 14, lineHeight: 1.6,
            }}>
              {t('sample.disclaimer')}
            </p>
          </div>

          {/* Right — workout preview card */}
          <div style={{
            background: '#FDFAF5', border: '1px solid #DDD0BA',
            borderRadius: 20, overflow: 'hidden',
          }}>
            {/* Hero image */}
            {(() => {
              const img = getProgramCardImage(selected);
              return (
                <div style={{ aspectRatio: '16/9', overflow: 'hidden', position: 'relative' }}>
                  <img
                    src={img.src1x}
                    srcSet={`${img.src1x} 1x, ${img.src2x} 2x`}
                    alt={presetTitle}
                    width={456}
                    height={257}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                  <div style={{
                    position: 'absolute', inset: 0,
                    background: 'linear-gradient(to bottom, transparent 40%, rgba(44,32,24,0.4) 100%)',
                  }} />
                </div>
              );
            })()}
            <div style={{ padding: '24px 24px 16px' }}>
              <h3 style={{
                fontSize: 20,
                fontWeight: 400, color: '#2C2018', marginBottom: 4,
              }}>{presetTitle}</h3>
              <p style={{
                fontSize: 12,
                color: '#7D6340', margin: 0,
              }}>
                {tc('sample.exerciseSummary', { count: selected.steps.length, min: totalMin })}
              </p>
            </div>
            <div style={{ borderTop: '1px solid #EDE4D4' }}>
              {selected.steps.map((step, i) => {
                const info = getExercise(step.exercise_id);
                const name = tExercises(`${step.exercise_id}.name`, { defaultValue: info?.name ?? step.exercise_id.replace(/_/g, ' ') });
                const detail = step.sets > 1
                  ? `${step.sets} sets · ${step.duration_sec}s`
                  : `${step.duration_sec}s`;
                return (
                  <div key={`${selected.tag}-${i}`} style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '11px 24px',
                    borderBottom: i < selected.steps.length - 1 ? '1px solid #EDE4D4' : 'none',
                  }}>
                    <CheckCircle2 style={{ width: 15, height: 15, flexShrink: 0, color: '#567348' }} />
                    <span style={{
                      flex: 1, fontSize: 14, color: '#2C2018',
                    }}>{name}</span>
                    <span style={{
                      fontSize: 12, color: '#7D6340', whiteSpace: 'nowrap',
                    }}>{detail}</span>
                  </div>
                );
              })}
            </div>
            <div style={{ padding: '16px 24px 20px' }}>
              <button
                onClick={handleTry}
                disabled={loading}
                style={{
                  width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  gap: 8, padding: '13px 24px', borderRadius: 12, border: 'none',
                  background: '#2C2018', color: '#F9F5EE',
                  fontWeight: 500, fontSize: 14,
                  boxShadow: '0 4px 22px rgba(44,32,24,0.22)',
                  cursor: loading ? 'default' : 'pointer',
                  opacity: loading ? 0.7 : 1, transition: 'opacity .2s',
                }}
              >
                {loading
                  ? <Loader2 style={{ width: 16, height: 16 }} className="animate-spin" />
                  : <Play style={{ width: 16, height: 16, fill: '#F9F5EE' }} />}
                {loading ? t('sample.loading') : t('sample.cta')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
