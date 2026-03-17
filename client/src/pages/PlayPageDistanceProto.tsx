/**
 * PlayPageDistanceProto — /proto/demo4
 * Play page redesign: title + timer are the visual anchors.
 *
 * Changes vs current:
 *   - Exercise name font scales down automatically for longer names (fixed card height)
 *   - LiquidFill kept — the countdown number inside it is slightly larger
 *   - Category / set badge faded to ~40% opacity
 */

import { useState, useEffect, useRef } from 'react';
import { Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { ExerciseAnimation } from '@/components/workout/ExerciseAnimation';
import { StepProgressBar } from '@/components/workout/StepProgressBar';
import { LiquidFill } from '@/components/workout/LiquidFill';

const STEPS = [
  { exercise_id: 'push_up',                  name: 'Push-Up',                   category: 'Push',       sets: 3, duration: 30 },
  { exercise_id: 'bodyweight_squat',          name: 'Bodyweight Squat',          category: 'Lower Body', sets: 3, duration: 40 },
  { exercise_id: 'overhead_tricep_extension', name: 'Overhead Tricep Extension', category: 'Push',       sets: 3, duration: 35 },
  { exercise_id: 'single_leg_glute_bridge',   name: 'Single-Leg Glute Bridge',   category: 'Lower Body', sets: 2, duration: 30 },
];

type Status = 'playing' | 'paused' | 'rest';

function useTimer(totalSec: number, running: boolean) {
  const [remaining, setRemaining] = useState(totalSec);
  const ref = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => { setRemaining(totalSec); }, [totalSec]);
  useEffect(() => {
    if (running) ref.current = setInterval(() => setRemaining(r => Math.max(0, r - 1)), 1000);
    else if (ref.current) clearInterval(ref.current);
    return () => { if (ref.current) clearInterval(ref.current); };
  }, [running]);
  return { remaining, reset: (t: number) => setRemaining(t) };
}

function useFrameIndex(playing: boolean) {
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setFrame(f => (f + 1) % 2), 800);
    return () => clearInterval(id);
  }, [playing]);
  return frame;
}

function formatTime(sec: number) {
  const m = Math.floor(Math.max(0, sec) / 60);
  const s = Math.max(0, sec) % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

// Liquid widget dimensions — slightly taller than current (110→124) so the number reads bigger
const LQ_W = 132;
const LQ_H = 124;

function InfoCard({
  step, status, remaining, totalTime, currentSet,
  onPrev, onNext, onTogglePlay,
}: {
  step: typeof STEPS[0];
  status: Status;
  remaining: number;
  totalTime: number;
  currentSet: number;
  onPrev: () => void;
  onNext: () => void;
  onTogglePlay: () => void;
}) {
  const isResting = status === 'rest';
  const isPlaying = status === 'playing';
  const isLastThree = remaining <= 3 && remaining > 0;
  const progress = totalTime > 0 ? Math.max(0, Math.min(1, 1 - remaining / totalTime)) : 0;
  const displayName = isResting ? 'Rest' : step.name;

  return (
    <div style={{
      background: '#FDFAF5', border: '1px solid #DDD0BA',
      borderRadius: 16, overflow: 'hidden',
      boxShadow: '0 1px 8px rgba(44,32,24,0.06)',
    }}>
      {/* Faded header */}
      <div style={{
        padding: '10px 16px 8px', display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', borderBottom: '1px solid #EDE4D4',
        opacity: 0.4,
      }}>
        <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 10, fontWeight: 500, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#B09878' }}>
          {isResting ? 'rest' : step.category}
        </span>
        {step.sets > 1 && (
          <span style={{ fontSize: 11, fontFamily: "'Outfit', sans-serif", color: '#8B6F47', background: 'rgba(139,111,71,0.1)', padding: '2px 8px', borderRadius: 99 }}>
            Set {currentSet} / {step.sets}
          </span>
        )}
      </div>

      {/* Name (left) + LiquidFill (right) — fixed height, name clamps at 3 lines */}
      <div style={{ display: 'grid', gridTemplateColumns: `1fr ${LQ_W}px` }}>
        <div style={{
          padding: '16px 12px 14px 16px',
          borderRight: '1px solid #EDE4D4',
          display: 'flex', alignItems: 'center',
          minHeight: LQ_H, overflow: 'hidden',
        }}>
          <h2 style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontSize: 28,
            fontWeight: 400,
            color: '#2C2018',
            lineHeight: 1.1,
            margin: 0,
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          } as React.CSSProperties}>
            {displayName}
          </h2>
        </div>

        <div style={{ position: 'relative', width: LQ_W, height: LQ_H, overflow: 'hidden' }}>
          <LiquidFill
            progress={progress}
            remaining={remaining}
            isLastThree={isLastThree}
            w={LQ_W}
            h={LQ_H}
            fontSize={52}
            fontWeight={400}
          />
        </div>
      </div>

      {/* Controls — prev/next faded, play stays full */}
      <div style={{
        padding: '10px 16px', borderTop: '1px solid #EDE4D4',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
      }}>
        <button onClick={onPrev} style={{ width: 36, height: 36, borderRadius: '50%', background: '#F3EDE3', border: '1px solid #DDD0BA', color: '#2C2018', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', opacity: 0.45 }}>
          <SkipBack size={15} />
        </button>
        <button onClick={onTogglePlay} style={{ width: 52, height: 52, borderRadius: '50%', background: '#2C2018', border: 'none', color: '#F9F5EE', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 4px 14px rgba(44,32,24,0.28)' }}>
          {isPlaying ? <Pause size={18} fill="#F9F5EE" /> : <Play size={18} fill="#F9F5EE" style={{ marginLeft: 1 }} />}
        </button>
        <button onClick={onNext} style={{ width: 36, height: 36, borderRadius: '50%', background: '#F3EDE3', border: '1px solid #DDD0BA', color: '#2C2018', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', opacity: 0.45 }}>
          <SkipForward size={15} />
        </button>
      </div>
    </div>
  );
}

// ── Full page inside a phone frame ────────────────────────────────────────────
function PlayerFrame({ pinnedExercise, label }: { pinnedExercise: number; label: string }) {
  const [stepIndex, setStepIndex] = useState(pinnedExercise);
  const [status, setStatus] = useState<Status>('paused');
  const [currentSet, setCurrentSet] = useState(1);

  const step = STEPS[stepIndex];
  const totalTime = status === 'rest' ? 15 : step.duration;
  const { remaining, reset } = useTimer(totalTime, status === 'playing' || status === 'rest');
  const frameIndex = useFrameIndex(status === 'playing');

  const workoutTotal = STEPS.reduce((s, e) => s + e.duration * e.sets, 0);
  const elapsed = Math.max(0, (stepIndex * 30) + (step.duration - remaining));
  const workoutProgress = Math.max(0, Math.min(1, elapsed / workoutTotal));

  function onNext() {
    if (currentSet < step.sets) { setCurrentSet(s => s + 1); }
    else { setStepIndex(i => Math.min(i + 1, STEPS.length - 1)); setCurrentSet(1); }
    reset(step.duration); setStatus('paused');
  }
  function onPrev() {
    if (currentSet > 1) { setCurrentSet(s => s - 1); }
    else { setStepIndex(i => Math.max(i - 1, 0)); setCurrentSet(1); }
    reset(step.duration); setStatus('paused');
  }
  function onTogglePlay() { setStatus(s => s === 'playing' ? 'paused' : 'playing'); }
  function onToggleRest() {
    if (status === 'rest') { setStatus('paused'); reset(step.duration); }
    else { setStatus('rest'); reset(15); }
  }

  const isResting = status === 'rest';
  const isPlaying = status === 'playing';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#8B6F47' }}>{label}</span>

      <div style={{
        width: 360, height: 700, borderRadius: 40,
        border: '1.5px solid #DDD0BA', overflow: 'hidden',
        boxShadow: '0 12px 48px rgba(44,32,24,0.12)',
        background: '#F9F5EE', display: 'flex', flexDirection: 'column',
      }}>
        {/* Notch */}
        <div style={{ height: 26, background: '#F9F5EE', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 80, height: 5, borderRadius: 99, background: 'rgba(44,32,24,0.1)' }} />
        </div>

        {/* Header */}
        <div style={{ padding: '2px 16px 6px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: '#2C2018', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ color: '#F9F5EE', fontSize: 13, fontWeight: 700, fontFamily: 'monospace' }}>&gt;_</span>
            </div>
            <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 14, fontWeight: 600, color: '#2C2018' }}>PromptFit</span>
          </div>
          <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#F3EDE3', border: '1px solid #DDD0BA' }} />
        </div>

        {/* Workout progress */}
        <div style={{ padding: '0 16px 6px', flexShrink: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
            <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 10, color: '#B09878' }}>{formatTime(elapsed)} elapsed</span>
            <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 10, color: '#B09878' }}>~{formatTime(workoutTotal - elapsed)} left</span>
          </div>
          <div style={{ height: 5, borderRadius: 99, background: '#DDD0BA', overflow: 'hidden' }}>
            <div style={{ height: '100%', borderRadius: 99, background: '#8B6F47', width: `${workoutProgress * 100}%`, transition: 'width 1s linear' }} />
          </div>
        </div>

        {/* Step dots */}
        <div style={{ padding: '0 16px 6px', flexShrink: 0 }}>
          <StepProgressBar currentStep={stepIndex} totalSteps={STEPS.length} />
        </div>

        {/* Animation + info card */}
        <div style={{ flex: 1, minHeight: 0, padding: '0 16px 14px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ flex: 1, minHeight: 0, position: 'relative', borderRadius: 20, border: '1px solid #DDD0BA', overflow: 'hidden' }}>
            {isResting ? (
              <div style={{ width: '100%', height: '100%', background: '#F3EDE3', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 56, fontWeight: 300, color: '#2C2018', letterSpacing: '-0.02em' }}>Rest.</span>
                <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 12, color: '#B09878', marginTop: 8 }}>
                  Next: <span style={{ color: '#2C2018', fontWeight: 500 }}>{STEPS[Math.min(stepIndex + 1, STEPS.length - 1)].name}</span>
                </p>
              </div>
            ) : (
              <ExerciseAnimation
                exerciseId={step.exercise_id}
                frameIndex={frameIndex}
                isPlaying={isPlaying}
                style={{ width: '100%', height: '100%' }}
              />
            )}
          </div>

          <InfoCard
            step={step}
            status={status}
            remaining={remaining}
            totalTime={totalTime}
            currentSet={currentSet}
            onPrev={onPrev}
            onNext={onNext}
            onTogglePlay={onTogglePlay}
          />
        </div>

        {/* Rest toggle */}
        <div style={{ flexShrink: 0, padding: '0 16px 10px', textAlign: 'center' }}>
          <button onClick={onToggleRest} style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, padding: '4px 14px', borderRadius: 99, border: '1px solid #DDD0BA', background: 'transparent', color: '#B09878', cursor: 'pointer' }}>
            {isResting ? 'End rest' : 'Simulate rest'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function PlayPageDistanceProto() {
  return (
    <div style={{ minHeight: '100vh', background: '#F3EDE3', padding: '40px 32px 80px' }}>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>

        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 36, fontWeight: 400, color: '#2C2018', marginBottom: 8 }}>
            Play Page — Distance Readability
          </h1>
          <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 13, color: '#8B6F47', lineHeight: 1.7 }}>
            Name scales down for longer titles. Each frame is independent.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 48, justifyContent: 'center', flexWrap: 'wrap', alignItems: 'flex-start' }}>
          <PlayerFrame pinnedExercise={0} label="Short — Push-Up" />
          <PlayerFrame pinnedExercise={2} label="Long — Overhead Tricep Extension" />
        </div>

      </div>
    </div>
  );
}
