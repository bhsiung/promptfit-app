/**
 * ExercisePage — Dedicated SEO-friendly page for each exercise
 * Route: /exercise/:exercise_id
 * Design: Luminous Minimal — two-column with category gradient hero
 */

import { useEffect, useState, useCallback } from 'react';
import { useParams, useLocation } from 'wouter';
import { ArrowLeft, Play, Loader2, Dumbbell, Zap } from 'lucide-react';
import { EXERCISE_MAP, CATEGORY_CONFIG } from '@/lib/exercises';
import { getActiveFramePair, getExerciseFrames } from '@/lib/imageAssets';
import SiteLogo from '@/components/SiteLogo';
import Footer from '@/components/Footer';

const DEMO_PLAN = (exerciseId: string) => ({
  title: 'Demo',
  steps: [{
    type: 'work',
    exercise_id: exerciseId,
    duration_sec: 30,
    sets: 1,
    set_rest_sec: 0,
    rest_after_sec: 0,
  }],
});

const FALLBACK_IMG = 'https://d2xsxph8kpxj0f.cloudfront.net/310519663298408851/XyFvSN3VK3nvaXR5w2ESua/push_up_frame1_thumb_2x_1ba804a2.webp';

function handleImgError(e: React.SyntheticEvent<HTMLImageElement>) {
  const img = e.currentTarget;
  if (img.src !== FALLBACK_IMG) img.src = FALLBACK_IMG;
}

export default function ExercisePage() {
  const params = useParams<{ exercise_id: string }>();
  const [, navigate] = useLocation();
  const exerciseId = params.exercise_id ?? '';
  const exercise = EXERCISE_MAP.get(exerciseId);
  const [loading, setLoading] = useState(false);
  const [frame, setFrame] = useState<1 | 2>(1);

  // SEO: set page title + meta description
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
  const isAnimated = framePair
    ? framePair.frame1.mobile_2x !== framePair.frame2.mobile_2x
    : false;

  // Toggle frames for live preview animation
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

  // 404 state
  if (!exercise) {
    return (
      <div className="min-h-screen bg-[#F5F5F7] flex flex-col">
        <header className="bg-white/80 backdrop-blur-xl border-b border-[#F0F0F5]">
          <div className="max-w-5xl mx-auto px-5 py-4">
            <SiteLogo />
          </div>
        </header>
        <div className="flex-1 flex flex-col items-center justify-center gap-3">
          <p className="text-[#1D1D1F] font-semibold text-lg">Exercise not found</p>
          <button onClick={() => navigate('/library')} className="text-[#007AFF] text-sm hover:opacity-70 transition-opacity">
            ← Back to library
          </button>
        </div>
        <Footer />
      </div>
    );
  }

  const config = CATEGORY_CONFIG[exercise.category];
  const currentFrame = frame === 1 ? framePair!.frame1 : framePair!.frame2;

  return (
    <div className="min-h-screen bg-[#F5F5F7]">
      {/* Sticky header */}
      <header className="bg-white/80 backdrop-blur-xl sticky top-0 z-10 border-b border-[#F0F0F5]">
        <div className="max-w-5xl mx-auto px-5 py-4 flex items-center gap-3">
          <button
            onClick={() => navigate('/library')}
            className="flex items-center gap-1.5 text-[#007AFF] text-sm font-medium hover:opacity-70 transition-opacity"
          >
            <ArrowLeft className="w-4 h-4" />
            Library
          </button>
          <div className="ml-auto">
            <SiteLogo size={36} />
          </div>
        </div>
      </header>

      {/* Hero: category gradient + name + muscles */}
      <div
        className="w-full py-12 px-5"
        style={{
          background: `linear-gradient(135deg, ${config.color}18 0%, ${config.color}38 100%)`,
        }}
      >
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-lg">{config.emoji}</span>
            <span
              className="text-xs font-semibold px-3 py-1 rounded-full text-white"
              style={{ backgroundColor: config.color }}
            >
              {config.label}
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#1D1D1F] mb-4 leading-tight">
            {exercise.name}
          </h1>
          <div className="flex flex-wrap gap-2">
            {exercise.primary_muscles.map(m => (
              <span
                key={m}
                className="text-sm font-medium text-white px-3 py-1 rounded-full"
                style={{ backgroundColor: `${config.color}99` }}
              >
                {m}
              </span>
            ))}
            {exercise.secondary_muscles.map(m => (
              <span
                key={m}
                className="text-sm font-medium text-[#3C3C43] bg-white/60 backdrop-blur-sm px-3 py-1 rounded-full"
              >
                {m}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Two-column body */}
      <main className="max-w-5xl mx-auto px-5 py-8">
        <div className="flex flex-col lg:flex-row gap-8">

          {/* Left: About + Pro Tips */}
          <div className="flex-1 min-w-0">
            <section className="mb-8">
              <h2 className="text-xs font-semibold text-[#8E8E93] uppercase tracking-widest mb-3">
                About
              </h2>
              <p className="text-[#1D1D1F] text-base leading-relaxed">
                {exercise.description}
              </p>
            </section>

            {exercise.pro_tips.length > 0 && (
              <section>
                <h2 className="text-xs font-semibold text-[#8E8E93] uppercase tracking-widest mb-4">
                  Pro Tips
                </h2>
                <ul className="space-y-4">
                  {exercise.pro_tips.map((tip, i) => (
                    <li key={i} className="flex gap-3">
                      <span
                        className="mt-0.5 w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center text-white text-[11px] font-bold"
                        style={{ backgroundColor: config.color }}
                      >
                        {i + 1}
                      </span>
                      <span className="text-[#3C3C43] text-sm leading-relaxed">{tip}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          {/* Right: sticky animation + actions + metadata */}
          <div className="lg:w-72 xl:w-80 flex-shrink-0">
            <div className="lg:sticky lg:top-24 space-y-4">

              {/* Animation preview */}
              <div className="bg-white rounded-2xl shadow-[0_1px_8px_rgba(0,0,0,0.06)] overflow-hidden">
                <div className="aspect-square bg-[#F5F5F7] flex items-center justify-center p-4">
                  <img
                    src={currentFrame.mobile_2x}
                    srcSet={`${currentFrame.mobile_1x} 1x, ${currentFrame.mobile_2x} 2x`}
                    alt={exercise.name}
                    className="w-full h-full object-contain"
                    onError={handleImgError}
                  />
                </div>
                {isAnimated && (
                  <div className="px-4 py-2 border-t border-[#F0F0F5] flex items-center gap-1.5">
                    <Zap className="w-3 h-3 text-[#8E8E93]" />
                    <span className="text-[10px] text-[#8E8E93] font-medium">Live preview</span>
                  </div>
                )}
              </div>

              {/* Try it CTA */}
              <button
                onClick={handleTryIt}
                disabled={loading}
                className="w-full py-3.5 rounded-2xl bg-[#007AFF] text-white font-semibold text-base flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all shadow-[0_4px_14px_rgba(0,122,255,0.30)] disabled:opacity-60"
              >
                {loading
                  ? <Loader2 className="w-5 h-5 animate-spin" />
                  : <Play className="w-5 h-5 fill-white" />}
                {loading ? 'Loading…' : 'Try it — 30 sec demo'}
              </button>

              {/* Equipment */}
              {exercise.equipment.length > 0 && (
                <div className="bg-white rounded-2xl p-4 shadow-[0_1px_8px_rgba(0,0,0,0.06)]">
                  <h3 className="text-xs font-semibold text-[#8E8E93] uppercase tracking-widest mb-2.5 flex items-center gap-1.5">
                    <Dumbbell className="w-3.5 h-3.5" />
                    Equipment
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {exercise.equipment.map(eq => (
                      <span key={eq} className="text-xs font-medium px-2.5 py-1 rounded-full bg-[#F5F5F7] text-[#3C3C43]">
                        {eq}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Muscles detail */}
              <div className="bg-white rounded-2xl p-4 shadow-[0_1px_8px_rgba(0,0,0,0.06)]">
                <h3 className="text-xs font-semibold text-[#8E8E93] uppercase tracking-widest mb-3">
                  Muscles
                </h3>
                <div className="space-y-3">
                  {exercise.primary_muscles.length > 0 && (
                    <div>
                      <p className="text-[10px] text-[#8E8E93] font-medium mb-1.5">Primary</p>
                      <div className="flex flex-wrap gap-1.5">
                        {exercise.primary_muscles.map(m => (
                          <span
                            key={m}
                            className="text-xs font-medium px-2.5 py-1 rounded-full text-white"
                            style={{ backgroundColor: config.color }}
                          >
                            {m}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {exercise.secondary_muscles.length > 0 && (
                    <div>
                      <p className="text-[10px] text-[#8E8E93] font-medium mb-1.5">Secondary</p>
                      <div className="flex flex-wrap gap-1.5">
                        {exercise.secondary_muscles.map(m => (
                          <span key={m} className="text-xs font-medium px-2.5 py-1 rounded-full bg-[#F5F5F7] text-[#6E6E73]">
                            {m}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
