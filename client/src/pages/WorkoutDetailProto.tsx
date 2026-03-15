/**
 * WorkoutDetailProto — Hero image layout variants for the exercise detail page
 * Exercise example: reverse_lunge (lower body → female character)
 * Images generated with nano-banana-2 (Replicate)
 *
 * Variant A — Full-bleed hero, content card below
 * Variant B — Editorial split: portrait image left, content right
 * Variant C — Cinematic hero + animation side-by-side below (preferred)
 *
 * Route: /proto/demo1
 */

import { useState, useEffect } from 'react';
import { ExerciseAnimation } from '@/components/workout/ExerciseAnimation';
import { getActiveFrames } from '@/lib/imageAssets';

const EXERCISE_ID = 'reverse_lunge';

const exercise = {
  id: EXERCISE_ID,
  name: 'Reverse Lunge',
  category: 'Lower Body',
  description: 'Step back, lower until both knees bend, push through front foot to return.',
  primaryMuscles: ['Glutes', 'Quads'],
  secondaryMuscles: ['Core', 'Adductors'],
  equipment: ['Bodyweight', 'Dumbbell', 'Kettlebell'],
  proTips: [
    'Keep front shin relatively vertical if knees feel cranky.',
    'Drive through the heel of the front foot to stand back up.',
    'Keep your torso upright — avoid leaning forward.',
  ],
};

const HERO_WIDE = '/exercise-reverse-lunge-hero.jpg';
const HERO_PORTRAIT = '/exercise-reverse-lunge-hero-v2.jpg';

// ─── Responsive CSS ────────────────────────────────────────────────────────────

const CSS = `
  /* Variant A */
  .vA-card { max-width: 800px; }

  /* Variant B */
  .vB-grid {
    display: grid;
    grid-template-columns: 380px 1fr;
    max-width: 900px;
    background: #FDFAF5;
    border: 1px solid #DDD0BA;
    border-radius: 20px;
    overflow: hidden;
  }
  .vB-img { min-height: 480px; }

  /* Variant C */
  .vC-body {
    display: grid;
    grid-template-columns: 1fr 1.1fr;
    gap: 40px;
    padding: 32px 36px 36px;
    align-items: start;
  }
  .vC-anim {
    width: 100%;
    aspect-ratio: 4/3;
    border-radius: 16px;
    overflow: hidden;
    border: 1px solid #EDE4D4;
  }

  /* Meta chips — 3 col on desktop */
  .meta-chips {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
  }

  /* ── Mobile ──────────────────────────────────────────────────── */
  @media (max-width: 680px) {
    .vB-grid { grid-template-columns: 1fr; }
    .vB-img { min-height: 260px; max-height: 300px; }

    .vC-body {
      grid-template-columns: 1fr;
      padding: 24px 20px 28px;
      gap: 24px;
    }

    .meta-chips { grid-template-columns: repeat(2, 1fr); }

    .proto-header { padding: 24px 20px 20px !important; }
    .proto-section { padding: 40px 20px 64px !important; gap: 56px !important; }
    .section-label { padding: 0 !important; }

    .vA-card { max-width: 100%; }
    .vA-content { padding: 20px 20px 24px !important; }
    .vB-content { padding: 24px 20px 28px !important; }

    .hero-title { font-size: 32px !important; }
    .vC-hero-title { font-size: 28px !important; }
    .vC-hero-bottom { padding: 20px 20px 16px !important; flex-direction: column !important; align-items: flex-start !important; gap: 14px !important; }
  }
`;

// ─── Shared atoms ──────────────────────────────────────────────────────────────

function MuscleTags({ primary, secondary }: { primary: string[]; secondary: string[] }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
        <span style={{
          fontFamily: "'Outfit', sans-serif", fontSize: 10, color: '#B09878',
          letterSpacing: '0.12em', textTransform: 'uppercase', minWidth: 56,
        }}>Primary</span>
        {primary.map(m => (
          <span key={m} style={{
            fontFamily: "'Outfit', sans-serif", fontSize: 11, color: '#7A9070',
            border: '1px solid #B0C4A8', borderRadius: 6, padding: '3px 10px',
          }}>{m}</span>
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
        <span style={{
          fontFamily: "'Outfit', sans-serif", fontSize: 10, color: '#B09878',
          letterSpacing: '0.12em', textTransform: 'uppercase', minWidth: 56,
        }}>Secondary</span>
        {secondary.map(m => (
          <span key={m} style={{
            fontFamily: "'Outfit', sans-serif", fontSize: 11, color: '#8B6F47',
            border: '1px solid #DDD0BA', borderRadius: 6, padding: '3px 10px',
          }}>{m}</span>
        ))}
      </div>
    </div>
  );
}

function MetaChips({ equipment, category }: { equipment: string[]; category: string }) {
  return (
    <div className="meta-chips">
      {[['Equipment', equipment.join(', ')], ['Category', category], ['Type', 'Unilateral']].map(([k, v]) => (
        <div key={k} style={{
          background: '#F3EDE3', border: '1px solid #DDD0BA',
          borderRadius: 10, padding: '10px 12px', textAlign: 'center',
        }}>
          <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 9, letterSpacing: '0.15em', color: '#B09878', textTransform: 'uppercase', marginBottom: 4 }}>{k}</div>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 13, fontWeight: 500, color: '#2C2018', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v}</div>
        </div>
      ))}
    </div>
  );
}

function TryButton({ dark = false }: { dark?: boolean }) {
  return (
    <button style={{
      background: dark ? '#F9F5EE' : '#2C2018',
      color: dark ? '#2C2018' : '#F9F5EE',
      border: 'none', borderRadius: 12, padding: '12px 26px',
      fontFamily: "'Outfit', sans-serif", fontSize: 14, fontWeight: 500,
      cursor: 'pointer',
      boxShadow: dark ? '0 4px 20px rgba(0,0,0,0.28)' : '0 4px 18px rgba(44,32,24,0.2)',
      display: 'inline-flex', alignItems: 'center', gap: 8, flexShrink: 0,
    }}>▶ Try 30s Demo</button>
  );
}

function SectionLabel({ letter, title, desc }: { letter: string; title: string; desc: string }) {
  return (
    <div className="section-label" style={{ marginBottom: 28 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 7 }}>
        <span style={{
          width: 34, height: 34, borderRadius: '50%',
          background: '#2C2018', color: '#F9F5EE',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: "'Cormorant Garamond', serif", fontSize: 17, fontWeight: 600, flexShrink: 0,
        }}>{letter}</span>
        <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 24, fontWeight: 400, color: '#2C2018', margin: 0 }}>{title}</h2>
      </div>
      <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 13, color: '#8B6F47', margin: '0 0 0 46px', lineHeight: 1.5 }}>{desc}</p>
    </div>
  );
}

// ─── Variant A — Full-bleed hero + content card below ─────────────────────────

function VariantA() {
  return (
    <div>
      <SectionLabel letter="A" title="Full-Bleed Hero" desc="16:9 image at top, content card below. Clean magazine-style, good for SEO pages." />
      <div className="vA-card" style={{ background: '#FDFAF5', border: '1px solid #DDD0BA', borderRadius: 20, overflow: 'hidden' }}>
        <div style={{ position: 'relative', width: '100%', aspectRatio: '16/9' }}>
          <img src={HERO_WIDE} alt="Reverse Lunge" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 33%', display: 'block' }} />
          <span style={{
            position: 'absolute', top: 14, left: 14,
            background: 'rgba(249,245,238,0.88)', backdropFilter: 'blur(8px)',
            border: '1px solid #DDD0BA', borderRadius: 8,
            fontFamily: "'Outfit', sans-serif", fontSize: 11, color: '#8B6F47',
            padding: '5px 12px', textTransform: 'uppercase', letterSpacing: '0.1em',
          }}>Lower Body</span>
        </div>
        <div className="vA-content" style={{ padding: '26px 30px 30px' }}>
          <MuscleTags primary={exercise.primaryMuscles} secondary={exercise.secondaryMuscles} />
          <h1 className="hero-title" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 38, fontWeight: 400, color: '#2C2018', margin: '16px 0 14px', lineHeight: 1.1 }}>{exercise.name}</h1>
          <p style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 300, fontSize: 15, color: '#2C2018', lineHeight: 1.85, marginBottom: 20 }}>{exercise.description}</p>
          <MetaChips equipment={exercise.equipment} category={exercise.category} />
          <div style={{ marginTop: 22 }}><TryButton /></div>
        </div>
      </div>
    </div>
  );
}

// ─── Variant B — Editorial split ──────────────────────────────────────────────

function VariantB() {
  return (
    <div>
      <SectionLabel letter="B" title="Editorial Split" desc="Portrait image left, content right. Magazine spread feel at full width." />
      <div className="vB-grid">
        <div className="vB-img" style={{ position: 'relative', overflow: 'hidden' }}>
          <img src={HERO_PORTRAIT} alt="Reverse Lunge" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 33%', display: 'block' }} />
          <div style={{
            position: 'absolute', bottom: 0, left: 0, right: 0,
            background: 'linear-gradient(to top, rgba(44,32,24,0.55), transparent)',
            padding: '40px 22px 18px',
          }}>
            <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 10, color: 'rgba(253,250,245,0.8)', letterSpacing: '0.18em', textTransform: 'uppercase' }}>Lower Body · Bodyweight</span>
          </div>
        </div>
        <div className="vB-content" style={{ padding: '32px 28px 28px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <MuscleTags primary={exercise.primaryMuscles} secondary={exercise.secondaryMuscles} />
          <h1 className="hero-title" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 40, fontWeight: 400, color: '#2C2018', lineHeight: 1.1, margin: 0 }}>{exercise.name}</h1>
          <p style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 300, fontSize: 15, color: '#2C2018', lineHeight: 1.85, margin: 0 }}>{exercise.description}</p>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {exercise.proTips.map((tip, i) => (
              <li key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <span style={{
                  width: 18, height: 18, borderRadius: '50%', flexShrink: 0,
                  background: '#8B6F47', color: '#F9F5EE',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: "'Outfit', sans-serif", fontSize: 9, fontWeight: 600, marginTop: 2,
                }}>{i + 1}</span>
                <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 300, fontSize: 13, color: '#2C2018', lineHeight: 1.65 }}>{tip}</span>
              </li>
            ))}
          </ul>
          <MetaChips equipment={exercise.equipment} category={exercise.category} />
          <div><TryButton /></div>
        </div>
      </div>
    </div>
  );
}

// ─── Variant C — Cinematic hero + animation side-by-side ──────────────────────

function VariantC() {
  const frameCount = getActiveFrames(EXERCISE_ID).length;
  const [frameIndex, setFrameIndex] = useState(0);

  useEffect(() => {
    if (frameCount <= 1) return;
    const id = setInterval(() => setFrameIndex(i => (i + 1) % frameCount), 800);
    return () => clearInterval(id);
  }, [frameCount]);

  return (
    <div>
      <SectionLabel letter="C" title="Cinematic + Animation" desc="Cinematic hero with floating title. Animation and content side-by-side below. Preferred direction." />
      <div style={{ background: '#FDFAF5', border: '1px solid #DDD0BA', borderRadius: 20, overflow: 'hidden', maxWidth: 900 }}>

        {/* ── Cinematic hero ─────────────────────────────────────── */}
        <div style={{ position: 'relative', width: '100%', aspectRatio: '16/9' }}>
          <img src={HERO_WIDE} alt="Reverse Lunge" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 33%', display: 'block' }} />
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(to bottom, rgba(0,0,0,0.04) 0%, rgba(44,32,24,0.68) 100%)',
          }} />
          <div className="vC-hero-bottom" style={{
            position: 'absolute', bottom: 0, left: 0, right: 0,
            padding: '28px 32px 22px',
            display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end',
          }}>
            <div>
              <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
                {exercise.primaryMuscles.map(m => (
                  <span key={m} style={{
                    fontFamily: "'Outfit', sans-serif", fontSize: 10,
                    color: 'rgba(253,250,245,0.75)', border: '1px solid rgba(253,250,245,0.28)',
                    borderRadius: 6, padding: '3px 9px',
                  }}>{m}</span>
                ))}
              </div>
              <h1 className="vC-hero-title" style={{
                fontFamily: "'Cormorant Garamond', serif", fontSize: 44,
                fontWeight: 400, color: '#FDFAF5', lineHeight: 1.05, margin: 0,
                textShadow: '0 2px 14px rgba(0,0,0,0.3)',
              }}>{exercise.name}</h1>
            </div>
            <TryButton dark />
          </div>
        </div>

        {/* ── Animation + content ────────────────────────────────── */}
        <div className="vC-body">
          {/* Left — animation */}
          <div>
            <div className="vC-anim">
              <ExerciseAnimation
                exerciseId={EXERCISE_ID}
                frameIndex={frameIndex}
                isPlaying={frameCount > 1}
              />
            </div>
            {frameCount > 1 && (
              <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, color: '#B09878', letterSpacing: '0.1em', textAlign: 'center', marginTop: 10, textTransform: 'uppercase' }}>↻ Live preview</p>
            )}
          </div>

          {/* Right — info */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <MuscleTags primary={exercise.primaryMuscles} secondary={exercise.secondaryMuscles} />
            <p style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 300, fontSize: 15, color: '#2C2018', lineHeight: 1.85, margin: 0 }}>{exercise.description}</p>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {exercise.proTips.map((tip, i) => (
                <li key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <span style={{
                    width: 18, height: 18, borderRadius: '50%', flexShrink: 0,
                    background: '#8B6F47', color: '#F9F5EE',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: "'Outfit', sans-serif", fontSize: 9, fontWeight: 600, marginTop: 2,
                  }}>{i + 1}</span>
                  <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 300, fontSize: 13, color: '#2C2018', lineHeight: 1.65 }}>{tip}</span>
                </li>
              ))}
            </ul>
            <MetaChips equipment={exercise.equipment} category={exercise.category} />
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────────

export default function WorkoutDetailProto() {
  return (
    <div style={{ background: '#F9F5EE', minHeight: '100vh', fontFamily: "'Outfit', sans-serif" }}>
      <style>{CSS}</style>

      {/* Header */}
      <div className="proto-header" style={{ borderBottom: '1px solid #DDD0BA', padding: '28px 48px 24px', background: '#FDFAF5' }}>
        <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, color: '#B09878', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 5 }}>Proto · Demo 1</p>
        <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 32, fontWeight: 400, color: '#2C2018', margin: '0 0 6px' }}>Workout Detail — Hero Image Variants</h1>
        <p style={{ color: '#8B6F47', fontSize: 13, margin: 0 }}>
          <strong>reverse_lunge</strong> · lower body → female character · images via nano-banana-2 · scroll to compare
        </p>
      </div>

      {/* Sections */}
      <div className="proto-section" style={{ maxWidth: 1100, margin: '0 auto', padding: '52px 48px 96px', display: 'flex', flexDirection: 'column', gap: 80 }}>
        <VariantA />
        <VariantB />
        <VariantC />
      </div>
    </div>
  );
}
