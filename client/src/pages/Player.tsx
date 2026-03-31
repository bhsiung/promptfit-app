/**
 * WorkoutPlayer — Main workout playback page
 * Design: Luminous Minimal — Apple Fitness+ inspired
 * Layout: h-dvh overflow-hidden — everything fits in one viewport, no scroll
 * Uses dvh (dynamic viewport height) so the layout tracks the address bar on mobile
 *   Header (fixed height) → WorkoutProgressBar → Animation → InfoCard
 *
 * Data sources (priority order):
 *   1. ?id=<planId>  → fetch from /api/get-plan/:id (Redis)
 *   2. #data=<b64>   → decode inline (legacy / GPT direct link)
 *   3. ?data=<b64>   → legacy query param fallback
 */

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useLocation } from 'wouter';
import { parseWorkoutFromUrl, validateWorkoutPlan, WorkoutPlan } from '@/lib/workoutSchema';
import { useWorkoutPlayer, START_COUNTDOWN_SEC } from '@/hooks/useWorkoutPlayer';
import { track } from '@/lib/analytics';
import { useWakeLock } from '@/hooks/useWakeLock';
import { ExerciseAnimation } from '@/components/workout/ExerciseAnimation';
import { ExerciseInfoCard } from '@/components/workout/ExerciseInfoCard';
import { LiquidFill } from '@/components/workout/LiquidFill';
import { CompletionScreen } from '@/components/workout/CompletionScreen';
import { PostWorkoutFeedback } from '@/components/workout/PostWorkoutFeedback';
import { VoicePicker, MuteButton } from '@/components/workout/VoicePicker';
import { AlertCircle, CheckCircle2, Dumbbell, Flame, Loader2, Play, ChevronLeft, SkipForward } from 'lucide-react';
import { getExercise } from '@/lib/exercises';
import { estimateCalories, formatCalories } from '@/lib/calories';
import { Link } from 'wouter';
import { useIsMobile } from '@/hooks/useMobile';
import SiteLogo from '@/components/SiteLogo';
import { muscleKey } from '@/lib/muscleKey';
import type { VoiceMode } from '@/lib/voiceMode';
import { getVoiceMode } from '@/lib/voiceMode';
import { setTTSLang } from '@/lib/tts';
import { useTranslation } from 'react-i18next';

type LoadState =
  | { status: 'loading' }
  | { status: 'no_data' }
  | { status: 'error'; errors: Array<{ path: string; message: string }>; isNotFound?: boolean }
  | { status: 'ready'; plan: WorkoutPlan };

/** Format seconds as mm:ss */
function formatTime(sec: number): string {
  const m = Math.floor(Math.max(0, sec) / 60);
  const s = Math.max(0, sec) % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function Player() {
  const { t: tp, i18n } = useTranslation('player');
  const { t: tc } = useTranslation('common');
  const { t: te } = useTranslation('exercises');

  // Set TTS language to match UI language — must be before any TTS playback
  useEffect(() => { setTTSLang(i18n.language); }, [i18n.language]);

  const [location] = useLocation();
  const [loadState, setLoadState] = useState<LoadState>({ status: 'loading' });
  const [showFeedback, setShowFeedback] = useState(true);
  const [voiceMode, setVoiceMode] = useState<VoiceMode>(() => getVoiceMode());

  // Only fetch data in browser (client-side only)
  useEffect(() => {
    const search = window.location.search;
    const hash = window.location.hash;
    const params = new URLSearchParams(search);
    const planId = params.get('id');

    if (planId) {
      setLoadState({ status: 'loading' });
      fetch(`/api/get-plan/${encodeURIComponent(planId)}`)
        .then(async (res) => {
          if (res.status === 404) {
            setLoadState({
              status: 'error',
              errors: [{ path: 'planId', message: tc('errors.planNotFound') }],
              isNotFound: true,
            });
            return;
          }
          if (!res.ok) {
            setLoadState({
              status: 'error',
              errors: [{ path: 'server', message: tc('errors.serverError', { status: res.status }) }],
            });
            return;
          }
          const data = await res.json();
          const result = validateWorkoutPlan(data);
          if (!result.valid) {
            setLoadState({ status: 'error', errors: result.errors });
          } else {
            track('plan_loaded', {
              plan_id: planId ?? undefined,
              exercise_count: result.plan!.steps.length,
              duration_min: Math.round(result.plan!.steps.reduce((s, st) => s + st.duration_sec * st.sets, 0) / 60),
            });
            setLoadState({ status: 'ready', plan: result.plan! });
          }
        })
        .catch(() => {
          setLoadState({
            status: 'error',
            errors: [{ path: 'network', message: tc('errors.networkError') }],
          });
        });
    } else if (hash || search) {
      const source = hash || search;
      const result = parseWorkoutFromUrl(source);
      if (!result) {
        setLoadState({ status: 'no_data' });
      } else if (!result.valid) {
        setLoadState({ status: 'error', errors: result.errors });
      } else {
        setLoadState({ status: 'ready', plan: result.plan! });
      }
    } else {
      setLoadState({ status: 'no_data' });
    }
  }, [location]);

  const plan = loadState.status === 'ready' ? loadState.plan : null;

  const {
    state,
    start,
    pause,
    resume,
    next,
    previous,
    skipRest,
    reset,
    totalSteps,
  } = useWorkoutPlayer(plan, voiceMode);

  const isMobile = useIsMobile();
  const animSize = isMobile ? 300 : 512;

  // Track exercise advancement
  const prevStepRef = useRef(-1);
  useEffect(() => {
    if (state.status === 'playing' && state.currentStepIndex !== prevStepRef.current) {
      prevStepRef.current = state.currentStepIndex;
      if (state.currentStep) {
        track('exercise_advanced', {
          step_index: state.currentStepIndex,
          total_steps: totalSteps,
          exercise_id: state.currentStep.exercise_id,
        });
      }
    }
  }, [state.status, state.currentStepIndex, state.currentStep, totalSteps]);

  // Track workout completion
  useEffect(() => {
    if (state.status === 'completed') {
      track('workout_completed', {
        exercise_count: totalSteps,
        duration_min: Math.round(state.workoutElapsed / 60),
      });
    }
  }, [state.status, totalSteps, state.workoutElapsed]);

  // Wake lock must be called here (before any early returns) to satisfy Rules of Hooks
  // Keep wake lock active during rest too, so screen doesn't dim between sets
  const isActiveForWakeLock = state.status === 'playing' || state.status === 'rest' || state.status === 'countdown';
  useWakeLock(isActiveForWakeLock);

  // "Lighting up" burst when countdown → playing
  const [showBurst, setShowBurst] = useState(false);
  const prevStatus = useRef(state.status);
  useEffect(() => {
    if (prevStatus.current === 'countdown' && state.status === 'playing') {
      setShowBurst(true);
      const t = setTimeout(() => setShowBurst(false), 700);
      return () => clearTimeout(t);
    }
    prevStatus.current = state.status;
  }, [state.status]);

  if (loadState.status === 'loading') return <LoadingScreen />;
  if (loadState.status === 'no_data') return <NoDataScreen />;
  if (loadState.status === 'error') return (
    <ErrorScreen errors={loadState.errors} isNotFound={loadState.isNotFound} />
  );

  const estimatedCalories = plan ? estimateCalories(plan.steps, 70) : 0;

  if (state.status === 'completed') {
    const workoutContext = [
      `Workout: ${plan?.title ?? 'Untitled'}`,
      `Exercises: ${plan?.steps.map(s => s.exercise_id).join(', ')}`,
      `Duration: ${formatTime(state.workoutElapsed)}`,
      `Steps: ${totalSteps}`,
      estimatedCalories > 0 ? `Estimated calories: ~${Math.round(estimatedCalories)} kcal` : '',
    ].filter(Boolean).join('\n');

    return (
      <div id="main" data-testid="complete-screen" className="min-h-dvh bg-[#F9F5EE] flex items-center justify-center overflow-y-auto">
        {/* Hidden elapsed element so E2E tests can read final elapsed value */}
        <span data-testid="workout-elapsed" className="sr-only">{tp('workout.elapsed', { time: formatTime(state.workoutElapsed) })}</span>
        <div className="w-full max-w-md px-5">
          <CompletionScreen
            totalSteps={totalSteps}
            caloriesBurned={estimatedCalories}
            workoutTitle={plan?.title}
            durationMin={Math.round(state.workoutElapsed / 60)}
            onRestart={() => { reset(); setTimeout(() => start(), 100); }}
          />
          {showFeedback && (
            <div className="mt-4">
              <PostWorkoutFeedback
                workoutContext={workoutContext}
                onDismiss={() => setShowFeedback(false)}
              />
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── Idle: show Start screen ────────────────────────────────────────────────
  if (state.status === 'idle' && plan) {
    return (
      <div id="main" className="h-dvh bg-[#F9F5EE] flex flex-col overflow-hidden">
        <header className="flex-none flex items-center justify-between px-5 pt-4 pb-2">
          <SiteLogo size={40} />
          <VoicePicker voiceMode={voiceMode} onVoiceModeChange={setVoiceMode} />
        </header>

        <div className="flex-1 flex flex-col items-center justify-center px-8 text-center gap-6 overflow-y-auto min-h-0">
          <div className="w-20 h-20 rounded-full flex items-center justify-center" style={{ background: 'rgba(139,111,71,0.1)' }}>
            <Dumbbell className="w-10 h-10" style={{ color: '#7A5F3A' }} />
          </div>
          <div className="flex flex-col gap-2">
            <h2 className="text-2xl font-bold text-[#2C2018]" style={{ fontWeight: 400, fontSize: 32 }}>{plan.title ?? tp('workout.defaultTitle')}</h2>
            {plan.description && (
              <p className="text-sm leading-relaxed max-w-xs mx-auto" style={{ color: '#7A5F3A', fontWeight: 300 }}>
                {plan.description}
              </p>
            )}
            <p className="text-xs mt-1" style={{ color: '#7D6340' }} data-testid="workout-duration-summary">
              {tp(totalSteps !== 1 ? 'workout.exercises_plural' : 'workout.exercises', { count: totalSteps })} · {tp('workout.duration', { min: Math.round(state.workoutTotal / 60) })}
              {estimatedCalories > 0 && (
                <span className="ml-2 inline-flex items-center gap-0.5">
                  <Flame className="w-3 h-3 text-[#FF6B00]" />
                  <span>{formatCalories(estimatedCalories)}</span>
                </span>
              )}
            </p>
          </div>
          <button
            onClick={() => {
              track('workout_started', { exercise_count: plan.steps.length });
              start();
            }}
            className="flex items-center gap-2 px-8 py-3.5 rounded-full active:scale-95 transition-all"
            style={{
              background: '#2C2018', color: '#F9F5EE',
              fontWeight: 500, fontSize: 15,
              border: 'none', boxShadow: '0 4px 22px rgba(44,32,24,0.22)',
            }}
          >
            <Play className="w-5 h-5 fill-current" />
            {tp('workout.startWorkout')}
          </button>

          {/* Exercise checklist */}
          <div
            data-testid="exercise-checklist"
            className="w-full max-w-xs text-left"
            style={{
              borderRadius: 16, background: 'rgba(249,245,238,0.8)', backdropFilter: 'blur(8px)',
              border: '1px solid #DDD0BA', overflow: 'auto', maxHeight: '40vh',
            }}
          >
            {plan.steps.map((step, i) => {
              const info = getExercise(step.exercise_id);
              const translatedName = te(`${step.exercise_id}.name`, { defaultValue: '' });
              const displayName = translatedName || (info?.name ?? step.exercise_id.replace(/_/g, ' '));
              const setsLabel = step.sets > 1 ? tp('idle.setsCount', { count: step.sets }) : '';
              const durationLabel = step.reps
                ? tp('idle.repsDuration', { reps: step.reps, sec: step.duration_sec })
                : `${step.duration_sec}s`;
              const detail = [setsLabel, durationLabel].filter(Boolean).join(' · ');
              return (
                <div key={i} className="flex items-center gap-3 px-4 py-3" style={{ borderBottom: i < plan.steps.length - 1 ? '1px solid #DDD0BA' : 'none' }}>
                  <CheckCircle2 className="w-4 h-4 flex-none" style={{ color: '#567348' }} />
                  <span className="text-sm flex-1" style={{ color: '#2C2018', fontWeight: 400 }}>{displayName}</span>
                  <span className="text-xs whitespace-nowrap" style={{ color: '#7D6340' }}>{detail}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // ── Countdown overlay — rendered as a layer, fades out on transition ────
  const isCountdown = state.status === 'countdown';
  const showCountdownOverlay = isCountdown || showBurst; // keep visible during burst fade
  const cdProgress = isCountdown ? state.countdownRemaining / START_COUNTDOWN_SEC : 0;

  const { currentStep, timeRemaining, totalTime, isLastThreeSeconds, frameIndex, status, currentSet, totalSets, workoutElapsed, workoutTotal, side } = state;
  const isPlaying = status === 'playing';
  const isResting = status === 'rest';
  const workoutRemaining = Math.max(0, workoutTotal - workoutElapsed);
  const workoutProgress = workoutTotal > 0 ? Math.min(1, workoutElapsed / workoutTotal) : 0;

  // Sets-aware canGoPrev/canGoNext
  // During rest, next button acts as skip rest (always enabled)
  const canGoPrev = state.currentStepIndex > 0 || currentSet > 1;
  const canGoNext = isResting ? true : (state.currentStepIndex < totalSteps - 1 || currentSet < totalSets);

  return (
    <div id="main" className="h-dvh bg-[#F9F5EE] flex flex-col overflow-hidden" style={{ position: 'relative' }}>
      {/* Lighting-up burst overlay */}
      {showBurst && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute', inset: 0, zIndex: 100, pointerEvents: 'none',
            background: 'rgba(255,255,255,0.92)',
            animation: 'burst-fade 700ms ease-out forwards',
          }}
        />
      )}
      <style>{`
        @keyframes burst-fade {
          0% { opacity: 1; }
          30% { opacity: 0.85; }
          100% { opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          @keyframes burst-fade {
            0% { opacity: 0.5; } 100% { opacity: 0; }
          }
        }
      `}</style>
      {/* Countdown overlay — fades out when transitioning to playing */}
      {showCountdownOverlay && (
        <div
          aria-live="assertive"
          className="flex flex-col items-center justify-center px-8"
          style={{
            position: 'absolute', inset: 0, zIndex: 90,
            background: '#1A1410',
            opacity: isCountdown ? 1 : 0,
            transition: 'opacity 600ms ease-out',
            pointerEvents: isCountdown ? 'auto' : 'none',
          }}
        >
          <p className="text-xs font-semibold tracking-widest uppercase mb-6" style={{ color: 'rgba(249,245,238,0.4)', letterSpacing: '0.22em' }}>{tp('countdown.getReady')}</p>
          <span className="sr-only">{isCountdown ? tp('countdown.startingIn', { seconds: state.countdownRemaining }) : ''}</span>
          <div className="relative flex items-center justify-center mb-6">
            <svg className="w-36 h-36 -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="6" />
              <circle
                cx="50" cy="50" r="44" fill="none"
                stroke="#7A5F3A" strokeWidth="6" strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 44}`}
                strokeDashoffset={`${2 * Math.PI * 44 * (1 - cdProgress)}`}
                style={{ transition: 'stroke-dashoffset 1s linear' }}
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-5xl tabular-nums leading-none" style={{ fontWeight: 300, color: '#F9F5EE' }}>
                {isCountdown ? state.countdownRemaining : ''}
              </span>
              <span className="text-xs mt-1" style={{ color: 'rgba(249,245,238,0.35)', letterSpacing: '0.15em' }}>{tp('countdown.seconds')}</span>
            </div>
          </div>
          {isCountdown && state.nextStepName && (() => {
            const nextStepIdx = state.currentStepIndex + 1;
            const nextStepData = plan?.steps[nextStepIdx];
            if (!nextStepData) return null;
            const nextExName = te(`${nextStepData.exercise_id}.name`, { defaultValue: nextStepData.exercise_id });
            const sideLabel = state.nextStepSide ? `, ${tp(`rest.side${state.nextStepSide === 'left' ? 'Left' : 'Right'}`)}` : '';
            const displayName = nextExName + sideLabel;
            return (
              <div className="text-center mb-8">
                <p className="text-xs uppercase tracking-widest mb-1" style={{ color: 'rgba(249,245,238,0.35)', letterSpacing: '0.2em' }}>{tp('countdown.firstUp')}</p>
                <p className="text-lg" style={{ color: '#F9F5EE', fontSize: 22, fontWeight: 400 }}>{displayName}</p>
              </div>
            );
          })()}
          {isCountdown && (
            <button
              data-testid="skip-countdown-btn"
              onClick={() => { skipRest(); }}
              className="mt-2 px-6 py-2.5 rounded-full active:scale-95 transition-all"
              style={{
                border: '1px solid rgba(255,255,255,0.15)',
                color: 'rgba(249,245,238,0.5)',
                background: 'transparent',
                fontSize: 13,
              }}
            >
              {tc('actions.skip')}
            </button>
          )}
        </div>
      )}
      {/* Header */}
      <header className="flex-none flex items-center justify-between px-5 pt-4 pb-2">
        <SiteLogo size={40} />
        <VoicePicker voiceMode={voiceMode} onVoiceModeChange={setVoiceMode} />
      </header>

      {/* Workout-level progress bar */}
      <div className="flex-none px-5 pb-3">
        <div className="flex items-center justify-between mb-1">
          <span data-testid="workout-elapsed" className="text-[11px]" style={{ color: '#7D6340' }}>
            {tp('workout.elapsed', { time: formatTime(workoutElapsed) })}
          </span>
          <span data-testid="workout-remaining" className="text-[11px]" style={{ color: '#7D6340' }}>
            {tp('workout.remaining', { time: formatTime(workoutRemaining) })}
          </span>
        </div>
        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: '#DDD0BA' }}>
          <div
            className="h-full rounded-full transition-all duration-1000 ease-linear"
            style={{ width: `${workoutProgress * 100}%`, background: '#7A5F3A' }}
          />
        </div>
      </div>


      {/* Visually hidden exercise transition announcements for screen readers */}
      <div aria-live="polite" className="sr-only">
        {currentStep && isPlaying && (
          <span>{te(`${currentStep.exercise_id}.name`, { defaultValue: getExercise(currentStep.exercise_id)?.name ?? currentStep.exercise_id.replace(/_/g, ' ') })}{side ? ` — ${side}` : ''}, {tp('exerciseInfo.set', { current: currentSet, total: totalSets })}</span>
        )}
        {isResting && (
          <span>{tp('rest.label')} {state.nextStepName ? tp('rest.nextUp', { exercise: state.nextStepName + (state.nextStepSide ? `, ${tp(`rest.side${state.nextStepSide === 'left' ? 'Left' : 'Right'}`)}` : '') }) : ''}</span>
        )}
      </div>

      {/* Main content: animation + info card, fills remaining viewport exactly */}
      <div className="flex-1 min-h-0 flex flex-col px-5 pt-3 pb-5">
        {currentStep && (
          <div className="flex flex-col gap-3 w-full flex-1 min-h-0 mx-auto" style={{ maxWidth: 640 }}>
            {isResting ? (
              <>
                {/* REST SCREEN — Variant E: Clean "休息。" + control card */}

                {/* Main area — just the rest state */}
                <div
                  data-testid="rest-label"
                  className="flex flex-col items-center justify-center flex-1 min-h-0"
                >
                  <h1 style={{
                    fontFamily: "'Cormorant Garamond', serif", fontSize: 96, fontWeight: 300,
                    color: '#2C2018', margin: 0, lineHeight: 1,
                  }}>
                    {tp('rest.label')}
                  </h1>
                </div>

                {/* Control card — [thumbnail + exercise] | [timer] + controls */}
                {state.nextStepName && (() => {
                  const nextExId = state.nextStepExerciseId;
                  const translatedName = nextExId ? te(`${nextExId}.name`, { defaultValue: state.nextStepName }) : state.nextStepName;
                  const sideLabel = state.nextStepSide ? `, ${tp(`rest.side${state.nextStepSide === 'left' ? 'Left' : 'Right'}`)}` : '';
                  const progress = timeRemaining / totalTime;
                  const isLastThree = timeRemaining <= 3;
                  const LQ_W = 110;
                  const LQ_H = 110;

                  return (
                    <div style={{
                      display: 'flex', flexDirection: 'column', borderRadius: 20, background: '#FDFAF5', border: '1px solid #DDD0BA',
                      overflow: 'hidden', flexShrink: 0,
                    }}>
                      {/* Grid: [thumbnail + exercise] | [timer] */}
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 140px', gap: 0 }}>
                        {/* Left: thumbnail + next exercise info */}
                        <div style={{
                          display: 'flex', alignItems: 'center', gap: 12, padding: '16px',
                          borderRight: '1px solid #EDE4D4',
                        }}>
                          {/* Thumbnail */}
                          <div style={{
                            borderRadius: 12, overflow: 'hidden', border: '1px solid #EDE4D4', background: '#F9F5EE',
                            width: 80, height: 80, flexShrink: 0,
                          }}>
                            {nextExId && (
                              <ExerciseAnimation
                                exerciseId={nextExId}
                                frameIndex={0}
                                isPlaying={false}
                                size={300}
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              />
                            )}
                          </div>
                          {/* Info */}
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 9, color: '#B09878', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>
                              {tp('rest.nextUpLabel')}
                            </div>
                            <h3 style={{
                              fontFamily: "'Cormorant Garamond', serif", fontSize: 18, fontWeight: 400,
                              color: '#2C2018', margin: 0, lineHeight: 1.2,
                            }}>
                              {translatedName}
                            </h3>
                            {sideLabel && (
                              <p style={{ fontSize: 11, color: '#7D6340', margin: '2px 0 0', fontWeight: 500 }}>
                                {sideLabel}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Right: Timer */}
                        <div style={{
                          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                          padding: '16px', position: 'relative',
                        }}>
                          <div style={{
                            position: 'relative', width: LQ_W, height: LQ_H, overflow: 'hidden', borderRadius: 8,
                          }}>
                            <LiquidFill
                              progress={1 - progress}
                              remaining={timeRemaining}
                              isLastThree={isLastThree}
                              w={LQ_W}
                              h={LQ_H}
                              fontSize={64}
                              fontWeight={300}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Bottom: Controls */}
                      <div style={{
                        display: 'flex', gap: 12, alignItems: 'center', justifyContent: 'center', padding: '12px 16px',
                        borderTop: '1px solid #EDE4D4',
                      }}>
                        <button
                          onClick={previous}
                          disabled={!canGoPrev}
                          style={{
                            width: 40, height: 40, borderRadius: '50%',
                            background: '#F3EDE3', border: '1px solid #DDD0BA', color: '#2C2018',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            cursor: canGoPrev ? 'pointer' : 'not-allowed', transition: 'all 0.2s',
                            opacity: canGoPrev ? 1 : 0.45,
                          }}
                        >
                          <ChevronLeft style={{ width: 14, height: 14 }} />
                        </button>
                        <button
                          onClick={resume}
                          style={{
                            width: 56, height: 56, borderRadius: '50%',
                            background: '#2C2018', border: 'none', color: '#FDFAF5',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            cursor: 'pointer', boxShadow: '0 4px 14px rgba(44,32,24,0.28)',
                            transition: 'all 0.3s',
                          }}
                        >
                          <Play style={{ width: 18, height: 18, fill: '#FDFAF5', marginLeft: 1 }} />
                        </button>
                        <button
                          onClick={skipRest}
                          style={{
                            width: 40, height: 40, borderRadius: '50%',
                            background: '#F3EDE3', border: '1px solid #DDD0BA', color: '#2C2018',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            cursor: 'pointer', transition: 'all 0.2s',
                          }}
                        >
                          <SkipForward style={{ width: 14, height: 14 }} />
                        </button>
                      </div>
                    </div>
                  );
                })()}
              </>
            ) : (
              <>
                {/* EXERCISE SCREEN — animation + info card */}
                {(() => {
                  const exInfo = getExercise(currentStep.exercise_id);
                  const muscles = exInfo?.primary_muscles ?? [];
                  const rawTip = exInfo?.pro_tips?.[0];
                  const tip = rawTip ? te(`${currentStep.exercise_id}.pro_tips.0`, { defaultValue: rawTip }) : undefined;
                  return (
                    <div data-testid="animation-container" style={{ position: 'relative', width: '100%', flex: '1 1 0', minHeight: 0, borderRadius: 24, border: '1px solid #DDD0BA', overflow: 'hidden', ...(isMobile ? {} : { maxHeight: 512, margin: '0 auto', alignSelf: 'center' as const }) }}>
                      <ExerciseAnimation
                        exerciseId={currentStep.exercise_id}
                        frameIndex={frameIndex}
                        isPlaying={isPlaying}
                        side={side}
                        size={animSize}
                        style={{ width: '100%', height: '100%' }}
                      />
                      {(muscles.length > 0 || tip) && (
                        <>
                          {/* Gradient scrim */}
                          <div style={{
                            position: 'absolute', bottom: 0, left: 0, right: 0, height: 80,
                            background: 'linear-gradient(to top, rgba(249,245,238,0.88) 0%, transparent 100%)',
                            pointerEvents: 'none', borderRadius: '0 0 24px 24px',
                          }} />
                          {/* Pro tip — bottom left */}
                          {tip && (
                            <div style={{ position: 'absolute', bottom: 13, left: 14, maxWidth: 'calc(100% - 160px)' }}>
                              <span style={{
                                fontStyle: 'italic',
                                fontSize: 13, fontWeight: 400, lineHeight: 1.3,
                                color: 'rgba(44,32,24,0.62)',
                                display: '-webkit-box', WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical', overflow: 'hidden',
                              } as React.CSSProperties}>{tip}</span>
                            </div>
                          )}
                          {/* Frosted muscle tags — bottom right */}
                          {muscles.length > 0 && (
                            <div style={{
                              position: 'absolute', bottom: 12, right: 14,
                              display: 'flex', gap: 5, flexWrap: 'wrap', justifyContent: 'flex-end',
                            }}>
                              {muscles.slice(0, 3).map(m => (
                                <span key={m} style={{
                                  fontSize: 10, fontWeight: 500,
                                  color: '#2C2018', letterSpacing: '0.03em',
                                  background: 'rgba(253,250,245,0.72)',
                                  backdropFilter: 'blur(10px)',
                                  WebkitBackdropFilter: 'blur(10px)',
                                  border: '1px solid rgba(221,208,186,0.55)',
                                  borderRadius: 99, padding: '3px 9px',
                                }}>{tc('muscles.' + muscleKey(m), { defaultValue: m })}</span>
                              ))}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  );
                })()}

                {/* Info card — during exercise */}
                <ExerciseInfoCard
                  step={currentStep}
                  side={side}
                  currentSet={currentSet}
                  totalSets={totalSets}
                  timeRemaining={timeRemaining}
                  totalTime={totalTime}
                  isPlaying={isPlaying}
                  isResting={false}
                  isLastThree={isLastThreeSeconds}
                  canGoPrev={canGoPrev}
                  canGoNext={canGoNext}
                  onPause={pause}
                  onPlay={resume}
                  onNext={next}
                  onPrev={previous}
                />
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function PlayerShell({ children }: { children: ReactNode }) {
  return (
    <div className="h-dvh bg-[#F9F5EE] flex flex-col overflow-hidden">
      <header className="flex-none flex items-center px-5 pt-4 pb-3" style={{ borderBottom: '1px solid rgba(210,196,174,0.3)' }}>
        <SiteLogo size={36} />
      </header>
      <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
        {children}
      </div>
    </div>
  );
}

function LoadingScreen() {
  const { t } = useTranslation('player');
  return (
    <PlayerShell>
      <Loader2 className="w-9 h-9 animate-spin mb-4" style={{ color: '#7A5F3A' }} />
      <p style={{ fontSize: 14, color: '#7D6340' }}>{t('loading')}</p>
    </PlayerShell>
  );
}

function NoDataScreen() {
  const { t } = useTranslation('player');
  const { t: tc } = useTranslation('common');
  return (
    <PlayerShell>
      <div style={{
        width: 64, height: 64, borderRadius: '50%', marginBottom: 20,
        background: 'rgba(139,111,71,0.1)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Dumbbell style={{ width: 30, height: 30, color: '#7A5F3A' }} />
      </div>
      <h1 style={{ fontWeight: 400, fontSize: 28, color: '#2C2018', marginBottom: 8 }}>
        {t('noData.title')}
      </h1>
      <p style={{ fontWeight: 300, fontSize: 14, color: '#7A5F3A', marginBottom: 24, maxWidth: 280, lineHeight: 1.7 }}>
        {t('noData.description')}
      </p>
      <Link href="/library">
        <button style={{
          background: '#2C2018', color: '#F9F5EE', border: 'none',
          borderRadius: 99, padding: '11px 28px',
          fontWeight: 500, fontSize: 14,
          boxShadow: '0 4px 16px rgba(44,32,24,0.22)', cursor: 'pointer',
        }}>
          {tc('actions.browseExercises')}
        </button>
      </Link>
    </PlayerShell>
  );
}

function ErrorScreen({ errors, isNotFound }: { errors: Array<{ path: string; message: string }>; isNotFound?: boolean }) {
  const { t } = useTranslation('player');
  const { t: tc } = useTranslation('common');
  return (
    <PlayerShell>
      <div className="w-full max-w-md rounded-2xl p-6 text-left" style={{ background: '#FDFAF5', border: '1px solid #DDD0BA' }}>
        <div className="flex items-center gap-3 mb-4">
          <div style={{
            width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
            background: 'rgba(192,74,53,0.1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <AlertCircle style={{ width: 18, height: 18, color: '#C04A35' }} />
          </div>
          <div>
            <h2 style={{ fontWeight: 500, fontSize: 18, color: '#2C2018' }}>
              {isNotFound ? t('error.planNotFound') : t('error.invalidPlan')}
            </h2>
            <p style={{ fontSize: 11, color: '#7D6340' }}>
              {t(errors.length !== 1 ? 'error.errorsFound_plural' : 'error.errorsFound', { count: errors.length })}
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 180, overflowY: 'auto' }}>
          {errors.map((err, i) => (
            <div key={i} style={{ background: 'rgba(192,74,53,0.06)', borderRadius: 10, padding: '10px 12px' }}>
              <p style={{ fontFamily: 'monospace', fontSize: 11, color: '#C04A35', marginBottom: 3 }}>{err.path}</p>
              <p style={{ fontSize: 12, color: '#7A5F3A' }}>{err.message}</p>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 16 }}>
          <Link href="/">
            <button style={{
              width: '100%', padding: '10px', borderRadius: 99,
              background: '#2C2018', color: '#F9F5EE', border: 'none',
              fontWeight: 500, fontSize: 14, cursor: 'pointer',
            }}>
              {isNotFound ? tc('actions.generateNew') : tc('actions.tryAgain')}
            </button>
          </Link>
        </div>
      </div>
    </PlayerShell>
  );
}
