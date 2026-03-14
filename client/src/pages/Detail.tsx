/**
 * ExercisePage — Dedicated SEO-friendly page for each exercise
 * Route: /exercise/:exercise_id
 * Design: Morning Linen — Warm cream · Cormorant serif · Editorial
 */

import { useEffect, useState, useCallback } from 'react';
import { useParams, useLocation } from 'wouter';
import { Loader2, Play } from 'lucide-react';
import { EXERCISE_MAP } from '@/lib/exercises';
import { getActiveFramePair } from '@/lib/imageAssets';
import Footer from '@/components/Footer';
import SiteLogo from '@/components/SiteLogo';

const DEMO_PLAN = (exerciseId: string) => ({
  title: 'Demo',
  steps: [{ type: 'work', exercise_id: exerciseId, duration_sec: 30, sets: 1, set_rest_sec: 0, rest_after_sec: 0 }],
});

const FALLBACK_IMG = 'https://d2xsxph8kpxj0f.cloudfront.net/310519663298408851/XyFvSN3VK3nvaXR5w2ESua/push_up_frame1_thumb_2x_1ba804a2.webp';

function handleImgError(e: React.SyntheticEvent<HTMLImageElement>) {
  const img = e.currentTarget;
  if (img.src !== FALLBACK_IMG) img.src = FALLBACK_IMG;
}

type Tab = 'about' | 'tips' | 'id';

export default function Detail() {
  const params = useParams<{ exercise_id: string }>();
  const [, navigate] = useLocation();
  const exerciseId = params.exercise_id ?? '';
  const exercise = EXERCISE_MAP.get(exerciseId);
  const [loading, setLoading] = useState(false);
  const [frame, setFrame] = useState<1 | 2>(1);
  const [tab, setTab] = useState<Tab>('about');
  const [copied, setCopied] = useState(false);

  // SEO
  useEffect(() => {
    if (!exercise) return;
    document.title = `${exercise.name} — PromptFit Exercise Guide`;
    let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'description';
      document.head.appendChild(meta);
    }
    meta.content = exercise.description;
    return () => { document.title = 'PromptFit'; };
  }, [exercise]);

  const framePair = exercise ? getActiveFramePair(exerciseId) : null;
  const isAnimated = framePair ? framePair.frame1.mobile_2x !== framePair.frame2.mobile_2x : false;

  useEffect(() => {
    if (!isAnimated) return;
    const id = setInterval(() => setFrame(f => f === 1 ? 2 : 1), 800);
    return () => clearInterval(id);
  }, [isAnimated]);

  const handleTryIt = useCallback(async () => {
    if (!exercise || loading) return;
    setLoading(true);
    try {
      const res = await fetch('/api/get-plan-id', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(DEMO_PLAN(exerciseId)),
      });
      if (res.ok) {
        const { id } = await res.json();
        navigate(`/play?id=${encodeURIComponent(id)}`);
      }
    } finally {
      setLoading(false);
    }
  }, [exercise, exerciseId, loading, navigate]);

  const handleCopyId = useCallback(() => {
    navigator.clipboard.writeText(exerciseId).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }, [exerciseId]);

  if (!exercise) {
    return (
      <div style={{ background: '#F9F5EE', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <header style={{ background: 'rgba(249,245,238,0.92)', borderBottom: '1px solid #DDD0BA', padding: '16px 48px' }}>
          <SiteLogo />
        </header>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
          <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, color: '#2C2018' }}>Exercise not found</p>
          <button onClick={() => navigate('/library')} style={{
            background: 'none', border: 'none', cursor: 'pointer',
            fontFamily: "'Outfit', sans-serif", fontSize: 13, color: '#8B6F47',
          }}>← Back to library</button>
        </div>
        <Footer />
      </div>
    );
  }

  const currentFrame = frame === 1 ? framePair!.frame1 : framePair!.frame2;
  const tabs: Array<{ key: Tab; label: string }> = [
    { key: 'about', label: 'About' },
    { key: 'tips', label: 'Pro Tips' },
    { key: 'id', label: 'Exercise ID' },
  ];

  return (
    <div style={{ background: '#F9F5EE', minHeight: '100vh' }}>
      {/* Sticky header — breadcrumb */}
      <header style={{
        background: 'rgba(249,245,238,0.94)', backdropFilter: 'blur(14px)',
        borderBottom: '1px solid #DDD0BA',
        position: 'sticky', top: 0, zIndex: 100,
        padding: '14px 48px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <SiteLogo />
          <span style={{ color: '#DDD0BA', fontFamily: "'Outfit', sans-serif", fontSize: 14, margin: '0 4px' }}>›</span>
          <button onClick={() => navigate('/library')} style={{
            background: 'none', border: 'none', cursor: 'pointer',
            fontFamily: "'Outfit', sans-serif", fontSize: 13, color: '#B09878',
          }}>Library</button>
          <span style={{ color: '#DDD0BA', fontFamily: "'Outfit', sans-serif", fontSize: 14, margin: '0 4px' }}>›</span>
          <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 13, color: '#2C2018' }}>{exercise.name}</span>
        </div>
      </header>

      {/* Body */}
      <main style={{ maxWidth: 1060, margin: '0 auto', padding: '52px 48px 80px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.1fr', gap: 60, alignItems: 'start' }}>

          {/* LEFT — animation + meta */}
          <div>
            <div style={{
              width: '100%', aspectRatio: '4/3',
              background: 'linear-gradient(135deg,#EDE4D4,#DDD0BA)',
              borderRadius: 20, marginBottom: 18,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: '1px solid #DDD0BA', overflow: 'hidden',
            }}>
              <img
                src={currentFrame.mobile_2x}
                srcSet={`${currentFrame.mobile_1x} 1x, ${currentFrame.mobile_2x} 2x`}
                alt={exercise.name}
                style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 16 }}
                onError={handleImgError}
              />
            </div>
            {isAnimated && (
              <p style={{
                fontFamily: "'Outfit', sans-serif", fontSize: 11,
                color: '#B09878', letterSpacing: '0.1em', textAlign: 'center',
                marginBottom: 16, textTransform: 'uppercase',
              }}>↻ Live preview</p>
            )}

            {/* Meta chips */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
              {[
                ['Equipment', exercise.equipment.join(', ') || 'Bodyweight'],
                ['Primary', exercise.primary_muscles.join(', ')],
                ['Category', exercise.category],
              ].map(([k, v]) => (
                <div key={k} style={{
                  background: '#F3EDE3', border: '1px solid #DDD0BA',
                  borderRadius: 10, padding: '12px 14px', textAlign: 'center',
                }}>
                  <div style={{
                    fontFamily: "'Outfit', sans-serif", fontSize: 9, letterSpacing: '0.15em',
                    color: '#B09878', textTransform: 'uppercase', marginBottom: 5,
                  }}>{k}</div>
                  <div style={{
                    fontFamily: "'Cormorant Garamond', serif", fontSize: 13,
                    fontWeight: 500, color: '#2C2018',
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}>{v}</div>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT — info */}
          <div>
            {/* Muscle tags with Primary/Secondary labels */}
            {(exercise.primary_muscles.length > 0 || exercise.secondary_muscles.length > 0) && (
              <div style={{ marginBottom: 24 }}>
                {exercise.primary_muscles.length > 0 && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                    <span style={{
                      fontFamily: "'Outfit', sans-serif", fontSize: 10, color: '#B09878',
                      letterSpacing: '0.12em', textTransform: 'uppercase', minWidth: 52,
                    }}>Primary</span>
                    {exercise.primary_muscles.map(m => (
                      <span key={m} style={{
                        fontFamily: "'Outfit', sans-serif", fontSize: 11, color: '#7A9070',
                        border: '1px solid #B0C4A8', borderRadius: 6, padding: '3px 10px',
                      }}>{m}</span>
                    ))}
                  </div>
                )}
                {exercise.secondary_muscles.length > 0 && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span style={{
                      fontFamily: "'Outfit', sans-serif", fontSize: 10, color: '#B09878',
                      letterSpacing: '0.12em', textTransform: 'uppercase', minWidth: 52,
                    }}>Secondary</span>
                    {exercise.secondary_muscles.map(m => (
                      <span key={m} style={{
                        fontFamily: "'Outfit', sans-serif", fontSize: 11, color: '#8B6F47',
                        border: '1px solid #DDD0BA', borderRadius: 6, padding: '3px 10px',
                      }}>{m}</span>
                    ))}
                  </div>
                )}
              </div>
            )}

            <h1 style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontSize: 'clamp(28px, 4vw, 46px)', fontWeight: 400,
              color: '#2C2018', lineHeight: 1.1, marginBottom: 28,
            }}>{exercise.name}</h1>

            {/* Tabs */}
            <div style={{ display: 'flex', borderBottom: '1px solid #DDD0BA', marginBottom: 22 }}>
              {tabs.map(t => (
                <button key={t.key} onClick={() => setTab(t.key)} style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  fontFamily: "'Outfit', sans-serif", fontSize: 13,
                  color: tab === t.key ? '#2C2018' : '#B09878',
                  padding: '9px 20px 9px 0',
                  borderBottom: `2px solid ${tab === t.key ? '#8B6F47' : 'transparent'}`,
                  marginBottom: -1, transition: 'color .15s',
                  fontWeight: tab === t.key ? 400 : 300,
                }}>{t.label}</button>
              ))}
            </div>

            {/* Tab content */}
            <div style={{ minHeight: 100 }}>
              {tab === 'about' && (
                <p style={{
                  fontFamily: "'Outfit', sans-serif", fontWeight: 300, fontSize: 16,
                  color: '#2C2018', lineHeight: 1.85,
                }}>{exercise.description}</p>
              )}
              {tab === 'tips' && exercise.pro_tips.length > 0 && (
                <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {exercise.pro_tips.map((tip, i) => (
                    <li key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                      <span style={{
                        width: 20, height: 20, borderRadius: '50%', flexShrink: 0,
                        background: '#8B6F47', color: '#F9F5EE',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontFamily: "'Outfit', sans-serif", fontSize: 10, fontWeight: 600, marginTop: 3,
                      }}>{i + 1}</span>
                      <span style={{
                        fontFamily: "'Outfit', sans-serif", fontWeight: 300, fontSize: 15,
                        color: '#2C2018', lineHeight: 1.7,
                      }}>{tip}</span>
                    </li>
                  ))}
                </ul>
              )}
              {tab === 'tips' && exercise.pro_tips.length === 0 && (
                <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 14, color: '#B09878' }}>No tips available.</p>
              )}
              {tab === 'id' && (
                <div>
                  <p style={{
                    fontFamily: "'Outfit', sans-serif", fontWeight: 300, fontSize: 13,
                    color: '#B09878', marginBottom: 10, lineHeight: 1.6,
                  }}>Copy this ID when prompting GPT:</p>
                  <div style={{
                    background: '#2C2018', borderRadius: 10, padding: '13px 18px',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  }}>
                    <code style={{ fontFamily: 'monospace', fontSize: 13, color: '#F9F5EE', letterSpacing: '0.03em' }}>
                      {exerciseId}
                    </code>
                    <button onClick={handleCopyId} style={{
                      background: copied ? 'rgba(122,144,112,0.2)' : 'rgba(255,255,255,0.1)',
                      border: 'none', borderRadius: 6, padding: '4px 11px',
                      color: copied ? '#7A9070' : '#C4A882', cursor: 'pointer',
                      fontSize: 11, fontFamily: "'Outfit', sans-serif", transition: 'all .2s',
                    }}>{copied ? 'Copied ✓' : 'Copy'}</button>
                  </div>
                </div>
              )}
            </div>

            {/* CTA */}
            <div style={{ marginTop: 36 }}>
              <button
                onClick={handleTryIt}
                disabled={loading}
                style={{
                  background: '#2C2018', color: '#F9F5EE', border: 'none',
                  borderRadius: 12, padding: '13px 30px',
                  fontFamily: "'Outfit', sans-serif", fontSize: 14, fontWeight: 500,
                  cursor: loading ? 'default' : 'pointer',
                  boxShadow: '0 4px 18px rgba(44,32,24,0.2)',
                  display: 'inline-flex', alignItems: 'center', gap: 8,
                  opacity: loading ? 0.7 : 1, transition: 'opacity .2s',
                }}
              >
                {loading
                  ? <Loader2 style={{ width: 15, height: 15 }} className="animate-spin" />
                  : <Play style={{ width: 15, height: 15, fill: '#F9F5EE' }} />}
                {loading ? 'Loading…' : 'Try 30s Demo'}
              </button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
