/**
 * Library — Exercise Library page
 * Design: Morning Linen — Warm cream · Cormorant serif · Editorial
 * Hero: Variant B — full overlay with search + filters inside the image
 */

import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useLocation } from 'wouter';
import { Loader2, Play } from 'lucide-react';
import { EXERCISES, CATEGORY_CONFIG, type ExerciseCategory } from '@/lib/exercises';
import Footer from '@/components/Footer';
import SiteLogo from '@/components/SiteLogo';
import { getActiveFramePair, getExerciseFrames } from '@/lib/imageAssets';
import { track } from '@/lib/analytics';

const LIBRARY_CSS = `
  .lib-hero-bottom {
    position: absolute;
    bottom: 0; left: 0; right: 0;
    padding: 0 48px 36px;
    display: flex;
    flex-direction: column;
    gap: 18px;
  }
  .lib-search-box {
    width: 100%;
    max-width: 380px;
    background: rgba(255,255,255,0.12);
    border: 1px solid rgba(255,255,255,0.25);
    border-radius: 10px;
    padding: 10px 14px 10px 36px;
    font-family: 'Outfit', sans-serif;
    font-size: 14px;
    color: #FDFAF5;
    outline: none;
  }
  .lib-search-box::placeholder { color: rgba(253,250,245,0.55); }
  .lib-search-box:focus {
    background: rgba(255,255,255,0.18);
    border-color: rgba(255,255,255,0.4);
  }
  .lib-filter-row { display: flex; gap: 6px; flex-wrap: wrap; }
  [role="button"]:focus-visible, .lib-filter-row button:focus-visible, .lib-search-box:focus-visible {
    outline: 2px solid #8B6F47;
    outline-offset: 2px;
  }
  @media (max-width: 680px) {
    .lib-hero-bottom { padding: 0 20px 24px; gap: 12px; }
    .lib-search-box { max-width: 100%; }
    .lib-hero-title { font-size: 32px !important; }
    .lib-header { padding: 12px 20px !important; }
    .lib-main { padding: 20px 20px 56px !important; }
  }
`;

const DEMO_PLAN_TEMPLATE = (exerciseId: string) =>
  JSON.stringify({
    title: 'Demo',
    steps: [{ type: 'work', exercise_id: exerciseId, duration_sec: 30, sets: 1, set_rest_sec: 0, rest_after_sec: 0 }],
  });

const FALLBACK_IMG = '/images/exercises/incline_push_up_bilateral_f1_300.webp';

function handleLibImgError(e: React.SyntheticEvent<HTMLImageElement>) {
  const img = e.currentTarget;
  if (img.src !== FALLBACK_IMG) img.src = FALLBACK_IMG;
}

function ExerciseCard({ exercise }: { exercise: (typeof EXERCISES)[0] }) {
  const framePair = getActiveFramePair(exercise.exercise_id);
  const meta = getExerciseFrames(exercise.exercise_id);
  const [, navigate] = useLocation();
  const [loading, setLoading] = useState(false);
  const [hovered, setHovered] = useState(false);

  const handleCardClick = useCallback(() => {
    navigate(`/exercise/${exercise.exercise_id}`);
  }, [exercise.exercise_id, navigate]);

  const handlePlay = useCallback(async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (loading) return;
    track('play_demo_click', { exercise_id: exercise.exercise_id });
    setLoading(true);
    try {
      const body = JSON.parse(DEMO_PLAN_TEMPLATE(exercise.exercise_id));
      const res = await fetch('/api/get-plan-id', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        const { id } = await res.json();
        navigate(`/play?id=${encodeURIComponent(id)}`);
      }
    } finally {
      setLoading(false);
    }
  }, [exercise.exercise_id, loading, navigate]);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleCardClick}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleCardClick(); } }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      aria-label={exercise.name}
      style={{
        background: '#FDFAF5',
        border: `1px solid ${hovered ? '#C4A882' : '#E8DECE'}`,
        borderRadius: 16, overflow: 'hidden', cursor: 'pointer',
        transition: 'border-color .2s, box-shadow .2s',
        boxShadow: hovered ? '0 4px 20px rgba(44,32,24,0.1)' : '0 1px 4px rgba(44,32,24,0.04)',
        outline: 'none',
      }}
    >
      {/* Image */}
      <div style={{
        position: 'relative', aspectRatio: '1',
        background: '#FFFFFF',
        overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <img
          data-testid="exercise-card-img"
          src={framePair.frame1.md_1x}
          srcSet={`${framePair.frame1.md_1x} 1x, ${framePair.frame1.md_2x} 2x`}
          alt={exercise.name}
          style={{
            width: '100%', height: '100%', objectFit: 'contain', padding: 10,
            transform: hovered ? 'scale(1.06)' : 'scale(1)', transition: 'transform .3s',
          }}
          loading="lazy"
          onError={handleLibImgError}
        />
        {meta.isPlaceholder && (
          <div style={{
            position: 'absolute', top: 7, right: 7,
            background: 'rgba(249,245,238,0.9)', borderRadius: 99, padding: '2px 7px',
          }}>
            <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 9, color: '#7D6340' }}>Preview</span>
          </div>
        )}
        {/* Play button — visible on hover */}
        <button
          onClick={handlePlay}
          style={{
            position: 'absolute', bottom: 7, right: 7,
            width: 44, height: 44, borderRadius: '50%',
            background: '#2C2018', border: 'none',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            opacity: hovered ? 1 : 0, transition: 'opacity .2s, outline .15s',
            boxShadow: '0 2px 10px rgba(44,32,24,0.3)',
          }}
          aria-label={`Play ${exercise.name}`}
        >
          {loading
            ? <Loader2 style={{ width: 13, height: 13, color: '#F9F5EE' }} className="animate-spin" />
            : <Play style={{ width: 13, height: 13, color: '#F9F5EE', fill: '#F9F5EE', marginLeft: 1 }} />}
        </button>
      </div>

      {/* Info */}
      <div style={{ padding: '12px 14px 14px' }}>
        <h3 style={{
          fontFamily: "'Cormorant Garamond', serif", fontSize: 15, fontWeight: 500,
          color: '#2C2018', marginBottom: 5, lineHeight: 1.3,
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
        }}>
          {exercise.name}
        </h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
          {exercise.primary_muscles.slice(0, 2).map(m => (
            <span key={m} style={{
              fontFamily: "'Outfit', sans-serif", fontSize: 9, color: '#7A5F3A',
              background: '#F3EDE3', border: '1px solid #DDD0BA',
              borderRadius: 4, padding: '2px 7px',
            }}>{m}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Library() {
  const [activeCategory, setActiveCategory] = useState<ExerciseCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = useMemo(() => {
    return EXERCISES.filter(ex => {
      const matchesCategory = activeCategory === 'all' || ex.category === activeCategory;
      const matchesSearch =
        !searchQuery ||
        ex.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ex.exercise_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ex.primary_muscles.some(m => m.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  // Debounced search tracking
  const searchTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    if (!searchQuery) return;
    clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(() => {
      track('library_search', { search_term: searchQuery });
    }, 600);
    return () => clearTimeout(searchTimerRef.current);
  }, [searchQuery]);

  const categories: Array<{ key: ExerciseCategory | 'all'; label: string; count: number }> = [
    { key: 'all', label: 'All', count: EXERCISES.length },
    ...(['lower', 'push', 'pull', 'core', 'conditioning'] as ExerciseCategory[]).map(cat => ({
      key: cat,
      label: CATEGORY_CONFIG[cat].label,
      count: EXERCISES.filter(e => e.category === cat).length,
    })),
  ];

  return (
    <div style={{ background: '#F9F5EE', minHeight: '100vh' }}>
      <style>{LIBRARY_CSS}</style>

      {/* Sticky header — logo only */}
      <header className="lib-header" style={{
        background: 'rgba(249,245,238,0.94)', backdropFilter: 'blur(14px)',
        borderBottom: '1px solid #DDD0BA',
        position: 'sticky', top: 0, zIndex: 100,
        padding: '14px 48px',
        display: 'flex', alignItems: 'center',
      }}>
        <SiteLogo />
      </header>

      {/* Hero — full overlay */}
      <div style={{ position: 'relative', width: '100%', aspectRatio: '16/9', maxHeight: 440, overflow: 'hidden' }}>
        <img
          src="/library-hero-tall.jpg"
          alt="Exercise Library"
          style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 33%', display: 'block' }}
        />
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to bottom, rgba(44,32,24,0.15) 0%, rgba(44,32,24,0.78) 100%)',
        }} />
        <div className="lib-hero-bottom">
          <div>
            <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, color: 'rgba(253,250,245,0.6)', letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: 6 }}>
              {EXERCISES.length} Exercises
            </p>
            <h1 className="lib-hero-title" style={{
              fontFamily: "'Cormorant Garamond', serif", fontSize: 46,
              fontWeight: 400, color: '#FDFAF5', lineHeight: 1.05, margin: 0,
              textShadow: '0 2px 14px rgba(0,0,0,0.3)',
            }}>Exercise Library</h1>
          </div>
          {/* Search inside hero */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div role="search" style={{ position: 'relative' }}>
              <svg aria-hidden="true" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
                width="14" height="14" viewBox="0 0 16 16" fill="none">
                <circle cx="7" cy="7" r="5.5" stroke="rgba(253,250,245,0.6)" strokeWidth="1.5" />
                <line x1="11" y1="11" x2="15" y2="15" stroke="rgba(253,250,245,0.6)" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <input
                className="lib-search-box"
                type="text"
                aria-label="Search exercises"
                placeholder="Search exercises, muscles…"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="lib-filter-row">
              {categories.map(cat => (
                <button
                  key={cat.key}
                  aria-label={`Filter by ${cat.label}`}
                  aria-pressed={activeCategory === cat.key}
                  onClick={() => { track('library_filter', { category: cat.key }); setActiveCategory(cat.key); }}
                  style={{
                    background: activeCategory === cat.key ? 'rgba(253,250,245,0.9)' : 'rgba(255,255,255,0.1)',
                    color: activeCategory === cat.key ? '#2C2018' : 'rgba(253,250,245,0.75)',
                    border: `1px solid ${activeCategory === cat.key ? 'transparent' : 'rgba(255,255,255,0.2)'}`,
                    borderRadius: 8, padding: '12px 16px', minHeight: 44,
                    fontFamily: "'Outfit', sans-serif", fontSize: 12,
                    cursor: 'pointer', transition: 'all .15s', fontWeight: 400,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {cat.label}
                  <span style={{ marginLeft: 4, opacity: 0.6, fontSize: 10 }}>{cat.count}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Grid */}
      <main className="lib-main" style={{ padding: '32px 48px 64px' }}>
        <div>
          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '80px 0' }}>
              <p style={{ fontFamily: "'Outfit', sans-serif", color: '#7D6340', fontSize: 14 }}>
                No exercises found for "{searchQuery}"
              </p>
              <button
                onClick={() => setSearchQuery('')}
                style={{
                  marginTop: 12, background: 'none', border: '1px solid #DDD0BA',
                  borderRadius: 8, padding: '12px 16px', cursor: 'pointer', minHeight: 44,
                  fontFamily: "'Outfit', sans-serif", fontSize: 13, color: '#7A5F3A',
                }}
              >
                Clear search
              </button>
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
              gap: 16,
            }}>
              {filtered.map(ex => (
                <ExerciseCard key={ex.exercise_id} exercise={ex} />
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
