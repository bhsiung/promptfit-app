/**
 * ExercisePage — Dedicated SEO-friendly page for each exercise
 * Route: /exercise/:exercise_id
 * Layout: Variant C — cinematic full-bleed hero + animation/content side-by-side below
 * Design: Morning Linen — Warm cream · Cormorant serif · Editorial
 */

import { useEffect, useLayoutEffect, useState, useCallback } from 'react';
import { useParams, useLocation } from 'wouter';
import { useTranslation } from 'react-i18next';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
import { Loader2, Play } from 'lucide-react';
import { EXERCISE_MAP } from '@/lib/exercises';
import { getActiveFrames } from '@/lib/imageAssets';
import { getExerciseHeroImage } from '@/lib/heroImages';
import Footer from '@/components/Footer';
import SiteLogo from '@/components/SiteLogo';
import { useLocalePath } from '@/contexts/LangContext';
import { ExerciseAnimation } from '@/components/workout/ExerciseAnimation';
import { track } from '@/lib/analytics';

const DEMO_PLAN = (exerciseId: string) => ({
  title: 'Demo',
  steps: [{ type: 'work', exercise_id: exerciseId, duration_sec: 30, sets: 1, set_rest_sec: 0, rest_after_sec: 0 }],
});

const CSS = `
  .detail-body {
    display: grid;
    grid-template-columns: 1fr 1.1fr;
    gap: 40px;
    padding: 32px 48px 48px;
    align-items: start;
    max-width: 1060px;
    margin: 0 auto;
  }
  .detail-anim {
    width: 100%;
    aspect-ratio: 4/3;
    border-radius: 16px;
    overflow: hidden;
    border: 1px solid #EDE4D4;
  }
  .detail-meta-chips {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
  }
  .detail-hero-bottom {
    position: absolute;
    bottom: 0; left: 0; right: 0;
    padding: 28px 48px 24px;
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
  }
  @media (max-width: 680px) {
    .detail-body {
      grid-template-columns: 1fr;
      padding: 24px 20px 36px;
      gap: 24px;
    }
    .detail-meta-chips {
      grid-template-columns: repeat(2, 1fr);
    }
    .detail-hero-bottom {
      padding: 20px 20px 16px;
      flex-direction: column;
      align-items: flex-start;
      gap: 14px;
    }
    .detail-hero-title {
      font-size: 28px !important;
    }
    .detail-header {
      padding: 14px 20px !important;
    }
  }
`;

export default function Detail() {
  const params = useParams<{ exercise_id: string }>();
  const [, navigate] = useLocation();
  const { t: te } = useTranslation('exercises');
  const { t: tc } = useTranslation('common');
  const { t: td } = useTranslation('detail');
  const lp = useLocalePath();
  const exerciseId = params.exercise_id ?? '';
  const exercise = EXERCISE_MAP.get(exerciseId);
  const [loading, setLoading] = useState(false);
  const [frameIndex, setFrameIndex] = useState(0);

  // Scroll to top on mount — fires before paint on client,
  // falls back to useEffect during SSR to avoid warnings
  useIsomorphicLayoutEffect(() => { window.scrollTo(0, 0); }, [exerciseId]);

  // Track detail view
  useEffect(() => {
    if (exercise) track('exercise_detail_view', { exercise_id: exerciseId });
  }, [exercise, exerciseId]);

  // Frame cycling
  const frameCount = exercise ? getActiveFrames(exerciseId).length : 1;
  useEffect(() => {
    if (frameCount <= 1) return;
    const id = setInterval(() => setFrameIndex(i => (i + 1) % frameCount), 800);
    return () => clearInterval(id);
  }, [frameCount]);

  const handleTryIt = useCallback(async () => {
    if (!exercise || loading) return;
    track('play_demo_click', { exercise_id: exerciseId });
    setLoading(true);
    try {
      const res = await fetch('/api/get-plan-id', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(DEMO_PLAN(exerciseId)),
      });
      if (res.ok) {
        const { id } = await res.json();
        navigate(`/train?id=${encodeURIComponent(id)}`);
      }
    } finally {
      setLoading(false);
    }
  }, [exercise, exerciseId, loading, navigate]);

  if (!exercise) {
    return (
      <div style={{ background: '#F9F5EE', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <header style={{ background: 'rgba(249,245,238,0.92)', borderBottom: '1px solid #DDD0BA', padding: '16px 48px' }}>
          <SiteLogo />
        </header>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
          <p style={{ fontSize: 22, color: '#2C2018' }}>{tc('notFound.title')}</p>
          <button onClick={() => navigate('/library')} style={{
            background: 'none', border: 'none', cursor: 'pointer',
            fontSize: 13, color: '#7A5F3A',
          }}>{tc('actions.back')}</button>
        </div>
        <Footer />
      </div>
    );
  }

  const heroSrc = getExerciseHeroImage(exerciseId);
  const categoryLabel = tc(`categories.${exercise.category}`, { defaultValue: exercise.category });

  return (
    <div style={{ background: '#F9F5EE', minHeight: '100vh' }}>
      <style>{CSS}</style>

      {/* Sticky header */}
      <header className="detail-header" style={{
        background: 'rgba(249,245,238,0.94)', backdropFilter: 'blur(14px)',
        borderBottom: '1px solid #DDD0BA',
        position: 'sticky', top: 0, zIndex: 100,
        padding: '14px 48px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <SiteLogo />
          <span style={{ color: '#DDD0BA', fontSize: 14, margin: '0 4px' }}>›</span>
          <button onClick={() => navigate('/library')} style={{
            background: 'none', border: 'none', cursor: 'pointer',
            fontSize: 13, color: '#7D6340',
          }}>{tc('nav.library')}</button>
          <span style={{ color: '#DDD0BA', fontSize: 14, margin: '0 4px' }}>›</span>
          <span style={{ fontSize: 13, color: '#2C2018' }}>{te(`${exerciseId}.name`, exercise.name)}</span>
        </div>
      </header>

      <main id="main">
        {/* ── Cinematic hero ──────────────────────────────────────── */}
        <div data-testid="exercise-hero-section" style={{ position: 'relative', width: '100%', aspectRatio: '16/9', maxHeight: 520, overflow: 'hidden' }}>
          <picture>
            <source type="image/webp" srcSet={heroSrc.replace('.jpg', '.webp')} />
            <img
              data-testid="exercise-hero-img"
              src={heroSrc}
              alt={`${te(`${exerciseId}.name`, exercise.name)} hero`}
              width={1024}
              height={576}
              fetchPriority="high"
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 33%', display: 'block' }}
            />
          </picture>
          {/* Dark gradient overlay */}
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(to bottom, rgba(0,0,0,0.04) 0%, rgba(44,32,24,0.68) 100%)',
          }} />
          {/* Floating content */}
          <div className="detail-hero-bottom">
            <div>
              <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
                <span style={{
                  fontSize: 10,
                  color: 'rgba(253,250,245,0.75)', border: '1px solid rgba(253,250,245,0.28)',
                  borderRadius: 6, padding: '3px 9px',
                }}>{categoryLabel}</span>
                {exercise.primary_muscles.slice(0, 2).map(m => {
                  const mk = m.replace(/\s+/g, '').replace(/^(.)/, (_: string, c: string) => c.toLowerCase());
                  return (
                    <span key={m} style={{
                      fontSize: 10,
                      color: 'rgba(253,250,245,0.65)', border: '1px solid rgba(253,250,245,0.2)',
                      borderRadius: 6, padding: '3px 9px',
                    }}>{tc(`muscles.${mk}`, { defaultValue: m })}</span>
                  );
                })}
              </div>
              <h1
                data-testid="exercise-hero-title"
                className="detail-hero-title"
                style={{
                  fontSize: 46,
                  fontWeight: 400, color: '#FDFAF5', lineHeight: 1.05, margin: 0,
                  textShadow: '0 2px 14px rgba(0,0,0,0.3)',
                }}
              >{te(`${exerciseId}.name`, exercise.name)}</h1>
            </div>
            <button
              data-testid="exercise-hero-cta"
              onClick={handleTryIt}
              disabled={loading}
              style={{
                background: '#F9F5EE', color: '#2C2018', border: 'none',
                borderRadius: 12, padding: '12px 26px',
                fontSize: 14, fontWeight: 500,
                cursor: loading ? 'default' : 'pointer', flexShrink: 0,
                boxShadow: '0 4px 20px rgba(0,0,0,0.28)',
                display: 'inline-flex', alignItems: 'center', gap: 8,
                opacity: loading ? 0.7 : 1, transition: 'opacity .2s',
              }}
            >
              {loading
                ? <Loader2 style={{ width: 15, height: 15 }} className="animate-spin" />
                : <Play style={{ width: 15, height: 15, fill: '#2C2018' }} />}
              {loading ? tc('loading') : td('tryDemo')}
            </button>
          </div>
        </div>

        {/* ── Animation + content ─────────────────────────────────── */}
        <div className="detail-body">
          {/* Left — animation */}
          <div>
            <div className="detail-anim">
              <ExerciseAnimation
                exerciseId={exerciseId}
                frameIndex={frameIndex}
                isPlaying={frameCount > 1}
                size={300}
              />
            </div>
            {frameCount > 1 && (
              <p style={{
                fontSize: 11,
                color: '#7D6340', letterSpacing: '0.1em', textAlign: 'center',
                marginTop: 10, textTransform: 'uppercase',
              }}>{td('livePreview')}</p>
            )}

            {/* Meta chips */}
            <div className="detail-meta-chips" style={{ marginTop: 16 }}>
              {[
                [td('equipment'), exercise.equipment.length > 0 ? exercise.equipment.map(e => tc(`equipment.${e.toLowerCase().replace(/\s+/g, '')}`, { defaultValue: e })).join(', ') : tc('equipment.bodyweight', { defaultValue: 'Bodyweight' })],
                [td('primary'), exercise.primary_muscles.map(m => tc(`muscles.${m.replace(/\s+/g, '').replace(/^(.)/, (_: string, c: string) => c.toLowerCase())}`, { defaultValue: m })).join(', ')],
                [td('category'), categoryLabel],
              ].map(([k, v]) => (
                <div key={k} style={{
                  background: '#F3EDE3', border: '1px solid #DDD0BA',
                  borderRadius: 10, padding: '10px 12px', textAlign: 'center',
                }}>
                  <div style={{
                    fontSize: 9, letterSpacing: '0.15em',
                    color: '#7D6340', textTransform: 'uppercase', marginBottom: 4,
                  }}>{k}</div>
                  <div style={{
                    fontSize: 13,
                    fontWeight: 500, color: '#2C2018',
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}>{v}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right — info */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Muscle tags */}
            {(exercise.primary_muscles.length > 0 || exercise.secondary_muscles.length > 0) && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {exercise.primary_muscles.length > 0 && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span style={{
                      fontSize: 10, color: '#7D6340',
                      letterSpacing: '0.12em', textTransform: 'uppercase', minWidth: 56,
                    }}>{td('primary')}</span>
                    {exercise.primary_muscles.map(m => {
                      const mk = m.replace(/\s+/g, '').replace(/^(.)/, (_: string, c: string) => c.toLowerCase());
                      return <span key={m} style={{
                        fontSize: 11, color: '#567348',
                        border: '1px solid #B0C4A8', borderRadius: 6, padding: '3px 10px',
                      }}>{tc(`muscles.${mk}`, { defaultValue: m })}</span>;
                    })}
                  </div>
                )}
                {exercise.secondary_muscles.length > 0 && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span style={{
                      fontSize: 10, color: '#7D6340',
                      letterSpacing: '0.12em', textTransform: 'uppercase', minWidth: 56,
                    }}>{td('secondary')}</span>
                    {exercise.secondary_muscles.map(m => {
                      const mk = m.replace(/\s+/g, '').replace(/^(.)/, (_: string, c: string) => c.toLowerCase());
                      return <span key={m} style={{
                        fontSize: 11, color: '#7A5F3A',
                        border: '1px solid #DDD0BA', borderRadius: 6, padding: '3px 10px',
                      }}>{tc(`muscles.${mk}`, { defaultValue: m })}</span>;
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Description */}
            <p style={{
              fontWeight: 300, fontSize: 16,
              color: '#2C2018', lineHeight: 1.85, margin: 0,
            }}>{te(`${exerciseId}.description`, exercise.description)}</p>

            {/* Pro tips */}
            {(te(`${exerciseId}.pro_tips`, { returnObjects: true, defaultValue: exercise.pro_tips }) as string[]).length > 0 && (
              <div>
                <p style={{
                  fontSize: 10, letterSpacing: '0.15em',
                  color: '#7D6340', textTransform: 'uppercase', marginBottom: 12,
                }}>{td('proTips')}</p>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {(te(`${exerciseId}.pro_tips`, { returnObjects: true, defaultValue: exercise.pro_tips }) as string[]).map((tip, i) => (
                    <li key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                      <span style={{
                        width: 20, height: 20, borderRadius: '50%', flexShrink: 0,
                        background: '#7A5F3A', color: '#F9F5EE',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 10, fontWeight: 600, marginTop: 2,
                      }}>{i + 1}</span>
                      <span style={{
                        fontWeight: 300, fontSize: 15,
                        color: '#2C2018', lineHeight: 1.7,
                      }}>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Exercise ID */}
            <div style={{ marginTop: 4 }}>
              <p style={{
                fontWeight: 300, fontSize: 13,
                color: '#7D6340', marginBottom: 10, lineHeight: 1.6,
              }}>{td('exerciseIdLabel')}</p>
              <div style={{
                background: '#2C2018', borderRadius: 10, padding: '13px 18px',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}>
                <code style={{ fontFamily: 'monospace', fontSize: 13, color: '#F9F5EE', letterSpacing: '0.03em' }}>
                  {exerciseId}
                </code>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
