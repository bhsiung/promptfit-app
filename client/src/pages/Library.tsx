/**
 * Library — Exercise Library page
 * Design: Morning Linen — Warm cream · Cormorant serif · Editorial
 */

import { useState, useMemo, useCallback } from 'react';
import { useLocation } from 'wouter';
import { Loader2, Play } from 'lucide-react';
import { EXERCISES, CATEGORY_CONFIG, type ExerciseCategory } from '@/lib/exercises';
import Footer from '@/components/Footer';
import SiteLogo from '@/components/SiteLogo';
import { getActiveFramePair, getExerciseFrames } from '@/lib/imageAssets';

const DEMO_PLAN_TEMPLATE = (exerciseId: string) =>
  JSON.stringify({
    title: 'Demo',
    steps: [{ type: 'work', exercise_id: exerciseId, duration_sec: 30, sets: 1, set_rest_sec: 0, rest_after_sec: 0 }],
  });

const FALLBACK_IMG = 'https://d2xsxph8kpxj0f.cloudfront.net/310519663298408851/XyFvSN3VK3nvaXR5w2ESua/push_up_frame1_thumb_2x_1ba804a2.webp';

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
      onClick={handleCardClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: '#FDFAF5',
        border: `1px solid ${hovered ? '#C4A882' : '#E8DECE'}`,
        borderRadius: 16, overflow: 'hidden', cursor: 'pointer',
        transition: 'border-color .2s, box-shadow .2s',
        boxShadow: hovered ? '0 4px 20px rgba(44,32,24,0.1)' : '0 1px 4px rgba(44,32,24,0.04)',
      }}
    >
      {/* Image */}
      <div style={{
        position: 'relative', aspectRatio: '1',
        background: '#FFFFFF',
        overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <img
          src={framePair.frame1.thumb_2x}
          srcSet={`${framePair.frame1.thumb_1x} 1x, ${framePair.frame1.thumb_2x} 2x`}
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
            <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 9, color: '#B09878' }}>Preview</span>
          </div>
        )}
        {/* Play button — visible on hover */}
        <button
          onClick={handlePlay}
          style={{
            position: 'absolute', bottom: 7, right: 7,
            width: 34, height: 34, borderRadius: '50%',
            background: '#2C2018', border: 'none',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            opacity: hovered ? 1 : 0, transition: 'opacity .2s',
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
              fontFamily: "'Outfit', sans-serif", fontSize: 9, color: '#8B6F47',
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
      {/* Sticky header */}
      <header style={{
        background: 'rgba(249,245,238,0.94)', backdropFilter: 'blur(14px)',
        borderBottom: '1px solid #DDD0BA',
        position: 'sticky', top: 0, zIndex: 100,
        padding: '14px 48px',
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          {/* Top row: logo + title */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <SiteLogo />
            <span style={{
              fontFamily: "'Cormorant Garamond', serif", fontSize: 18, fontWeight: 400,
              color: '#2C2018', letterSpacing: '0.02em',
            }}>Exercise Library</span>
          </div>
          {/* Search + filters */}
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            {/* Search with icon */}
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <svg
                style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
                width="14" height="14" viewBox="0 0 16 16" fill="none"
              >
                <circle cx="7" cy="7" r="5.5" stroke="#B09878" strokeWidth="1.5" />
                <line x1="11" y1="11" x2="15" y2="15" stroke="#B09878" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <input
                type="text"
                placeholder="Search exercises, muscles..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{
                  width: 230, background: '#F3EDE3', border: '1px solid #DDD0BA',
                  borderRadius: 9, padding: '7px 12px 7px 30px',
                  fontFamily: "'Outfit', sans-serif", fontWeight: 300, fontSize: 13,
                  color: '#2C2018', outline: 'none',
                }}
              />
            </div>
            {/* Category filters */}
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
              {categories.map(cat => (
                <button
                  key={cat.key}
                  onClick={() => setActiveCategory(cat.key)}
                  style={{
                    background: activeCategory === cat.key ? '#2C2018' : 'transparent',
                    color: activeCategory === cat.key ? '#F9F5EE' : '#8B6F47',
                    border: `1px solid ${activeCategory === cat.key ? '#2C2018' : '#DDD0BA'}`,
                    borderRadius: 7, padding: '6px 14px',
                    fontFamily: "'Outfit', sans-serif", fontSize: 12,
                    cursor: 'pointer', transition: 'all .15s', fontWeight: 400,
                  }}
                >
                  {cat.label}
                  <span style={{ marginLeft: 4, opacity: 0.55, fontSize: 10 }}>{cat.count}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Grid */}
      <main style={{ padding: '32px 48px 64px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '80px 0' }}>
              <p style={{ fontFamily: "'Outfit', sans-serif", color: '#B09878', fontSize: 14 }}>
                No exercises found for "{searchQuery}"
              </p>
              <button
                onClick={() => setSearchQuery('')}
                style={{
                  marginTop: 12, background: 'none', border: '1px solid #DDD0BA',
                  borderRadius: 8, padding: '7px 16px', cursor: 'pointer',
                  fontFamily: "'Outfit', sans-serif", fontSize: 13, color: '#8B6F47',
                }}
              >
                Clear search
              </button>
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
              gap: 20,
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
