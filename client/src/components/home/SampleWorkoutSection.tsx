/**
 * SampleWorkoutSection — Prompt example + playable workout preview
 * On-site conversion path: try a workout without ChatGPT
 */

import { useState, useCallback } from 'react';
import { useLocation } from 'wouter';
import { CheckCircle2, Loader2, Play, MessageSquare } from 'lucide-react';
import { SAMPLE_PLAN, SAMPLE_PLAN_STEPS } from '@/lib/samplePlan';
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
  @media (max-width: 760px) {
    .sample-section { padding: 64px 24px; }
    .sample-grid { grid-template-columns: 1fr; gap: 32px; }
  }
`;

export default function SampleWorkoutSection() {
  const [, navigate] = useLocation();
  const [loading, setLoading] = useState(false);

  const handleTry = useCallback(async () => {
    if (loading) return;
    track('cta_sample_workout_click');
    setLoading(true);
    try {
      const res = await fetch('/api/get-plan-id', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(SAMPLE_PLAN),
      });
      if (res.ok) {
        const { id } = await res.json();
        navigate(`/play?id=${encodeURIComponent(id)}`);
      }
    } finally {
      setLoading(false);
    }
  }, [loading, navigate]);

  const totalMin = Math.round(
    SAMPLE_PLAN_STEPS.reduce(
      (acc, s) => acc + s.duration_sec * s.sets + s.set_rest_sec * (s.sets - 1) + s.rest_after_sec,
      0,
    ) / 60,
  );

  return (
    <>
      <style>{CSS}</style>
      <div className="sample-section">
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <p style={{
            fontFamily: "'Outfit', sans-serif", fontSize: 10, letterSpacing: '0.24em',
            color: '#7D6340', textTransform: 'uppercase', marginBottom: 18,
          }}>See it in action</p>
          <h2 style={{
            fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(32px, 4vw, 48px)',
            fontWeight: 400, color: '#2C2018', lineHeight: 1.1, marginBottom: 16,
          }}>
            One prompt. <em style={{ color: '#7A5F3A' }}>Full workout.</em>
          </h2>
          <p style={{
            fontFamily: "'Outfit', sans-serif", fontWeight: 300, fontSize: 16,
            color: '#7A5F3A', lineHeight: 1.7, maxWidth: 460, margin: '0 auto',
          }}>
            Animated, timed, ready to go. No ChatGPT needed to try it.
          </p>
        </div>

        <div className="sample-grid">
          {/* Left — chat bubble prompt */}
          <div>
            <div style={{
              background: '#FDFAF5', border: '1px solid #DDD0BA',
              borderRadius: 20, padding: 28,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
                <div style={{
                  width: 32, height: 32, borderRadius: '50%',
                  background: 'rgba(139,111,71,0.1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <MessageSquare style={{ width: 15, height: 15, color: '#7A5F3A' }} />
                </div>
                <span style={{
                  fontFamily: "'Outfit', sans-serif", fontSize: 11, color: '#7D6340',
                  letterSpacing: '0.1em', textTransform: 'uppercase',
                }}>Sample prompt</span>
              </div>
              <p style={{
                fontFamily: "'Cormorant Garamond', serif", fontSize: 22,
                fontWeight: 400, fontStyle: 'italic', color: '#2C2018',
                lineHeight: 1.5, margin: 0,
              }}>
                "25 minutes, kettlebell + dumbbell, lower body focus"
              </p>
            </div>
            <p style={{
              fontFamily: "'Outfit', sans-serif", fontWeight: 300, fontSize: 12,
              color: '#7D6340', marginTop: 14, lineHeight: 1.6,
            }}>
              PromptFit only receives your workout description — never your conversations or personal data.
            </p>
          </div>

          {/* Right — workout preview card */}
          <div style={{
            background: '#FDFAF5', border: '1px solid #DDD0BA',
            borderRadius: 20, overflow: 'hidden',
          }}>
            <div style={{ padding: '24px 24px 16px' }}>
              <h3 style={{
                fontFamily: "'Cormorant Garamond', serif", fontSize: 20,
                fontWeight: 400, color: '#2C2018', marginBottom: 4,
              }}>{SAMPLE_PLAN.title}</h3>
              <p style={{
                fontFamily: "'Outfit', sans-serif", fontSize: 12,
                color: '#7D6340', margin: 0,
              }}>
                {SAMPLE_PLAN_STEPS.length} exercises · ~{totalMin} min
              </p>
            </div>
            <div style={{ borderTop: '1px solid #EDE4D4' }}>
              {SAMPLE_PLAN_STEPS.map((step, i) => {
                const info = getExercise(step.exercise_id);
                const name = info?.name ?? step.exercise_id.replace(/_/g, ' ');
                const detail = step.sets > 1
                  ? `${step.sets} sets · ${step.duration_sec}s`
                  : `${step.duration_sec}s`;
                return (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '11px 24px',
                    borderBottom: i < SAMPLE_PLAN_STEPS.length - 1 ? '1px solid #EDE4D4' : 'none',
                  }}>
                    <CheckCircle2 style={{ width: 15, height: 15, flexShrink: 0, color: '#567348' }} />
                    <span style={{
                      flex: 1, fontFamily: "'Outfit', sans-serif", fontSize: 14, color: '#2C2018',
                    }}>{name}</span>
                    <span style={{
                      fontFamily: "'Outfit', sans-serif", fontSize: 12, color: '#7D6340', whiteSpace: 'nowrap',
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
                  fontFamily: "'Outfit', sans-serif", fontWeight: 500, fontSize: 14,
                  boxShadow: '0 4px 22px rgba(44,32,24,0.22)',
                  cursor: loading ? 'default' : 'pointer',
                  opacity: loading ? 0.7 : 1, transition: 'opacity .2s',
                }}
              >
                {loading
                  ? <Loader2 style={{ width: 16, height: 16 }} className="animate-spin" />
                  : <Play style={{ width: 16, height: 16, fill: '#F9F5EE' }} />}
                {loading ? 'Loading...' : 'Try This Workout →'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
