/**
 * Programs — Workout programs organized by goal
 * Route: /programs
 * Design: Morning Linen
 */

import { useState, useCallback, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useTranslation } from 'react-i18next';
import { Play, Loader2, Clock, Dumbbell, Gauge, ExternalLink } from 'lucide-react';
import { PRESET_WORKOUTS, PROGRAM_CATEGORIES, getProgramCardImage, type ProgramCategory, type PresetWorkout } from '@/lib/presetWorkouts';
import { getExercise } from '@/lib/exercises';
import Footer from '@/components/Footer';
import SiteHeader from '@/components/SiteHeader';
import { useLocalePath } from '@/contexts/LangContext';
import { track } from '@/lib/analytics';

const GPT_URL = 'https://chatgpt.com/g/g-69a6a7084d3081919b2a1b8477087141-promptfit';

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

const CSS = `
  .programs-header { padding: 14px 48px; }
  .programs-hero {
    padding: 64px 48px 48px;
    text-align: center;
  }
  .programs-body {
    max-width: 960px;
    margin: 0 auto;
    padding: 0 48px 64px;
  }
  .programs-cat-nav {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
    justify-content: center;
    margin-bottom: 48px;
  }
  .programs-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 20px;
    margin-bottom: 32px;
  }
  .programs-gpt-cta {
    max-width: 640px;
    margin: 0 auto;
    padding: 64px 48px;
    text-align: center;
  }
  @media (max-width: 680px) {
    .programs-header { padding: 12px 20px; }
    .programs-hero { padding: 40px 20px 32px; }
    .programs-body { padding: 0 20px 48px; }
    .programs-grid { grid-template-columns: 1fr; }
    .programs-gpt-cta { padding: 48px 20px; }
  }
`;

function WorkoutCard({ workout }: { workout: PresetWorkout }) {
  const { t: tProg } = useTranslation('programs');
  const { t: tc } = useTranslation('common');
  const { t: te } = useTranslation('exercises');
  const [, navigate] = useLocation();
  const [loading, setLoading] = useState(false);
  const cardImage = getProgramCardImage(workout);
  const displayTitle = workout.title ? tProg(`presets.${workout.title}.title`, { defaultValue: workout.title }) : '';
  const displayDesc = workout.title ? tProg(`presets.${workout.title}.description`, { defaultValue: workout.description ?? '' }) : (workout.description ?? '');

  const handleStart = useCallback(async () => {
    if (loading) return;
    track('programs_start_workout', { title: workout.title });
    setLoading(true);
    try {
      const res = await fetch('/api/get-plan-id', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(workout),
      });
      if (res.ok) {
        const { id } = await res.json();
        navigate(`/train?id=${encodeURIComponent(id)}`);
      }
    } finally {
      setLoading(false);
    }
  }, [workout, loading, navigate]);

  return (
    <div style={{
      background: '#FDFAF5', border: '1px solid #E8DECE', borderRadius: 16,
      overflow: 'hidden', display: 'flex', flexDirection: 'column',
    }}>
      {/* Hero image */}
      <div style={{ aspectRatio: '16/9', overflow: 'hidden', position: 'relative' }}>
        <img
          src={cardImage.src1x}
          srcSet={`${cardImage.src1x} 1x, ${cardImage.src2x} 2x`}
          alt={displayTitle}
          width={456}
          height={257}
          loading="lazy"
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to bottom, transparent 40%, rgba(44,32,24,0.5) 100%)',
        }} />
      </div>
      <div style={{ padding: '16px 20px 20px', display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
      <h3 style={{
        fontSize: 18, fontWeight: 500,
        color: '#2C2018', margin: 0,
      }}>{displayTitle}</h3>
      <p style={{
        fontSize: 13, color: '#7D6340',
        lineHeight: 1.6, margin: 0,
      }}>{displayDesc}</p>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        {[
          { icon: Clock, text: tProg(durationKey(workout.duration), { defaultValue: workout.duration }) },
          { icon: Dumbbell, text: tc('equipment.' + equipmentKey(workout.equipment), { defaultValue: workout.equipment }) },
          { icon: Gauge, text: tc('difficulty.' + workout.difficulty.toLowerCase(), { defaultValue: workout.difficulty }) },
        ].map(({ icon: Icon, text }, idx) => (
          <span key={idx} style={{
            display: 'inline-flex', alignItems: 'center', gap: 4,
            fontSize: 11, color: '#8B6F47',
          }}>
            <Icon style={{ width: 12, height: 12 }} />
            {text}
          </span>
        ))}
      </div>
      <div style={{
        fontSize: 11, color: '#B09878',
        lineHeight: 1.5, minHeight: 34,
        display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
        overflow: 'hidden',
      }}>
        {workout.steps.map((s, i) => {
          const ex = getExercise(s.exercise_id);
          const name = te(`${s.exercise_id}.name`, { defaultValue: ex?.name ?? s.exercise_id });
          return (
            <span key={s.exercise_id + i}>
              {i > 0 && ' · '}
              <a
                href={`/exercise/${s.exercise_id}`}
                style={{ color: '#8B6F47', textDecoration: 'none' }}
                onMouseEnter={e => (e.currentTarget.style.textDecoration = 'underline')}
                onMouseLeave={e => (e.currentTarget.style.textDecoration = 'none')}
              >{name}</a>
            </span>
          );
        })}
      </div>
      <div style={{ marginTop: 'auto', paddingTop: 4 }}>
        <button
          onClick={handleStart}
          disabled={loading}
          style={{
            width: '100%', background: '#2C2018', color: '#FDFAF5', border: 'none',
            borderRadius: 10, padding: '10px 20px', cursor: loading ? 'default' : 'pointer',
            fontSize: 13, fontWeight: 500,
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            opacity: loading ? 0.7 : 1, transition: 'opacity .2s',
          }}
        >
          {loading
            ? <Loader2 style={{ width: 14, height: 14 }} className="animate-spin" />
            : <Play style={{ width: 14, height: 14, fill: '#FDFAF5' }} />}
          {loading ? tc('loading') : tc('startWorkout')}
        </button>
      </div>
      </div>
    </div>
  );
}

const VALID_CATEGORIES = new Set<string>(['all', 'quick', 'core', 'lower', 'upper', 'cardio', 'mobility']);

function getCategoryFromHash(): ProgramCategory | 'all' {
  if (typeof window === 'undefined') return 'all';
  const hash = window.location.hash.slice(1);
  return VALID_CATEGORIES.has(hash) ? (hash as ProgramCategory | 'all') : 'all';
}

export default function Programs() {
  const { t } = useTranslation('programs');
  const { t: tc } = useTranslation('common');
  const lp = useLocalePath();
  const [activeCategory, setActiveCategory] = useState<ProgramCategory | 'all'>(getCategoryFromHash);

  useEffect(() => {
    const onHashChange = () => setActiveCategory(getCategoryFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleCategoryChange = useCallback((cat: ProgramCategory | 'all') => {
    setActiveCategory(cat);
    window.history.replaceState(null, '', cat === 'all' ? lp('/programs') : `${lp('/programs')}#${cat}`);
  }, [lp]);

  const filtered = activeCategory === 'all'
    ? PRESET_WORKOUTS
    : PRESET_WORKOUTS.filter(w => w.category === activeCategory);

  return (
    <div style={{ background: '#F9F5EE', minHeight: '100vh' }}>
      <style>{CSS}</style>

      <SiteHeader />

      <main id="main">
      {/* Hero */}
      <div className="programs-hero">
        <p style={{
          fontSize: 10, letterSpacing: '0.24em',
          color: '#7D6340', textTransform: 'uppercase', marginBottom: 16,
        }}>{t('hero.count', { count: PRESET_WORKOUTS.length })}</p>
        <h1 style={{
          fontSize: 'clamp(32px, 5vw, 50px)', fontWeight: 400,
          color: '#2C2018', lineHeight: 1.1, marginBottom: 16,
        }}>{t('hero.title')}</h1>
        <p style={{
          fontWeight: 300, fontSize: 16,
          color: '#7A5F3A', lineHeight: 1.8, maxWidth: 480, margin: '0 auto',
        }}>{t('hero.description')}</p>
      </div>

      {/* Category filter */}
      <div className="programs-body">
        <div className="programs-cat-nav">
          <button
            onClick={() => handleCategoryChange('all')}
            style={{
              background: activeCategory === 'all' ? '#2C2018' : '#F3EDE3',
              color: activeCategory === 'all' ? '#FDFAF5' : '#7D6340',
              border: `1px solid ${activeCategory === 'all' ? '#2C2018' : '#DDD0BA'}`,
              borderRadius: 8, padding: '10px 16px', minHeight: 44,
              fontSize: 13,
              cursor: 'pointer', transition: 'all .15s',
            }}
          >{t('all')}</button>
          {PROGRAM_CATEGORIES.map(cat => (
            <button
              key={cat.key}
              onClick={() => { track('programs_filter', { category: cat.key }); handleCategoryChange(cat.key); }}
              style={{
                background: activeCategory === cat.key ? '#2C2018' : '#F3EDE3',
                color: activeCategory === cat.key ? '#FDFAF5' : '#7D6340',
                border: `1px solid ${activeCategory === cat.key ? '#2C2018' : '#DDD0BA'}`,
                borderRadius: 8, padding: '10px 16px', minHeight: 44,
                fontSize: 13,
                cursor: 'pointer', transition: 'all .15s',
              }}
            >{t(`categories.${cat.key}.name`, { defaultValue: cat.label })}</button>
          ))}
        </div>

        {/* Category description */}
        {activeCategory !== 'all' && (
          <p style={{
            fontSize: 14, color: '#7A5F3A',
            textAlign: 'center', marginBottom: 32, lineHeight: 1.7,
          }}>
            {t(`categories.${activeCategory}.description`, { defaultValue: PROGRAM_CATEGORIES.find(c => c.key === activeCategory)?.description })}
          </p>
        )}

        {/* Workout grid */}
        <div className="programs-grid">
          {filtered.map(w => <WorkoutCard key={w.title} workout={w} />)}
        </div>
      </div>

      {/* GPT upsell */}
      <div style={{ borderTop: '1px solid #DDD0BA', background: '#F3EDE3' }}>
        <div className="programs-gpt-cta">
          <p style={{
            fontSize: 10, letterSpacing: '0.24em',
            color: '#7D6340', textTransform: 'uppercase', marginBottom: 16,
          }}>{t('custom.label')}</p>
          <h2 style={{
            fontSize: 'clamp(28px, 4vw, 42px)',
            fontWeight: 400, color: '#2C2018', lineHeight: 1.1, marginBottom: 16,
          }}>{t('custom.heading')}</h2>
          <p style={{
            fontWeight: 300, fontSize: 15,
            color: '#7A5F3A', lineHeight: 1.8, marginBottom: 24,
          }}>
            {t('custom.description')}
          </p>
          <div style={{
            display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 28,
            fontSize: 13, color: '#8B6F47', fontStyle: 'italic',
          }}>
            <p style={{ margin: 0 }}>"{t('custom.example1')}"</p>
            <p style={{ margin: 0 }}>"{t('custom.example2')}"</p>
            <p style={{ margin: 0 }}>"{t('custom.example3')}"</p>
          </div>
          <a
            href={GPT_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track('programs_gpt_cta_click')}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '14px 32px', borderRadius: 12,
              background: '#2C2018', color: '#FDFAF5',
              fontSize: 14, fontWeight: 500,
              textDecoration: 'none', transition: 'all .15s',
            }}
          ><ExternalLink style={{ width: 14, height: 14 }} />{tc('nav.talkToCoach')}</a>
        </div>
      </div>
      </main>

      <Footer />
    </div>
  );
}
