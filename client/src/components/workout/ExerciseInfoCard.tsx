/**
 * ExerciseInfoCard — Variant C: editorial split
 * Left column: exercise name. Right column: LiquidFill timer widget.
 * Design: Morning Linen — warm cream card, espresso controls.
 */

import { cn } from '@/lib/utils';
import { getExercise } from '@/lib/exercises';
import { useTranslation } from 'react-i18next';
import type { WorkoutStep } from '@/lib/workoutSchema';
import type { ExerciseSide, InternalStep } from '@/hooks/useWorkoutPlayer';
import { LiquidFill } from './LiquidFill';
import { Pause, Play, SkipBack, SkipForward } from 'lucide-react';

// Liquid widget dimensions — right column
const LQ_W = 132;
const LQ_H = 124;

interface ExerciseInfoCardProps {
  step: WorkoutStep | InternalStep;
  side?: ExerciseSide;
  className?: string;
  currentSet?: number;
  totalSets?: number;
  timeRemaining?: number;
  totalTime?: number;
  isLastThree?: boolean;
  /** True when the workout is actively progressing — exercise countdown OR
   *  rest countdown. When true, the centre control shows Pause and tapping
   *  it freezes whichever timer is running. False during paused/idle/countdown
   *  → control shows Play. */
  isPlaying?: boolean;
  canGoPrev?: boolean;
  canGoNext?: boolean;
  isResting?: boolean;
  onPlay?: () => void;
  onPause?: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  /* During rest, display next step info instead of current */
  nextStepName?: string;
  nextStepSide?: ExerciseSide;
  nextStepCategory?: string;
  nextStepReps?: number;
}

/** Resolve which rep count (if any) should be shown on the exercise card. */
export function resolveDisplayedReps(
  isResting: boolean,
  stepReps?: number,
  nextStepName?: string,
  nextStepReps?: number,
): number | undefined {
  const reps = isResting ? (nextStepName ? nextStepReps : undefined) : stepReps;
  return reps && reps > 0 ? reps : undefined;
}

export function ExerciseInfoCard({
  step,
  side,
  className,
  currentSet,
  totalSets,
  timeRemaining,
  totalTime,
  isLastThree = false,
  isPlaying = false,
  canGoPrev = false,
  canGoNext = false,
  isResting = false,
  nextStepName,
  nextStepSide,
  nextStepCategory,
  nextStepReps,
  onPlay,
  onPause,
  onPrev,
  onNext,
}: ExerciseInfoCardProps) {
  const { t } = useTranslation('train');
  const { t: tCommon } = useTranslation('common');
  const { t: tExercises } = useTranslation('exercises');
  const exercise = getExercise(step.exercise_id);
  const internalStep = step as InternalStep;
  const translatedName = tExercises(`${step.exercise_id}.name`, { defaultValue: '' });
  const baseName = translatedName || step.label || internalStep._displayName || exercise?.name || step.exercise_id.replace(/_/g, ' ');
  const sideLabel = side === 'left' ? t('rest.sideLeft', { defaultValue: 'Left' }) : side === 'right' ? t('rest.sideRight', { defaultValue: 'Right' }) : '';
  const displayName = sideLabel ? `${baseName}，${sideLabel}` : baseName;
  const displayedReps = resolveDisplayedReps(isResting, step.reps, nextStepName, nextStepReps);

  const hasMultipleSets = totalSets !== undefined && totalSets > 1;
  const setLabel = hasMultipleSets && currentSet ? t('exerciseInfo.set', { current: currentSet, total: totalSets }) : null;

  const hasTimer = timeRemaining !== undefined && totalTime !== undefined && totalTime > 0;
  const progress = hasTimer ? Math.max(0, Math.min(1, 1 - timeRemaining! / totalTime!)) : 0;


  return (
    <div
      className={cn('rounded-2xl overflow-hidden', className)}
      style={{
        background: '#FDFAF5',
        border: '1px solid #DDD0BA',
        boxShadow: '0 1px 8px rgba(44,32,24,0.06)',
      }}
    >
      {/* Header: category + set badge */}
      {(!isResting || (isResting && nextStepCategory)) && <div style={{
        padding: '12px 16px 10px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        borderBottom: '1px solid #EDE4D4',
        opacity: 0.4,
      }}>
        <span style={{
          fontSize: 10, fontWeight: 500,
          letterSpacing: '0.14em', textTransform: 'uppercase', color: '#7D6340',
        }}>
          {isResting && nextStepCategory
            ? tCommon(`categories.${nextStepCategory}`, { defaultValue: nextStepCategory })
            : exercise?.category
            ? tCommon(`categories.${exercise.category}`, { defaultValue: exercise.category })
            : 'exercise'}
        </span>
        {!isResting && setLabel && (
          <span
            data-testid="set-badge"
            style={{
              fontSize: 11, fontWeight: 500,
              color: '#7A5F3A', background: 'rgba(139,111,71,0.1)',
              padding: '2px 8px', borderRadius: 99,
            }}
          >
            {setLabel}
          </span>
        )}
      </div>}

      {/* Editorial split: name left | liquid timer right */}
      <div style={{ display: 'grid', gridTemplateColumns: hasTimer && (!isResting || (isResting && nextStepName)) ? `1fr ${LQ_W}px` : '1fr' }}>
        {/* Left: exercise name — show next step during rest if available */}
        {(!isResting || (isResting && nextStepName)) && (
          <div style={{
            padding: '16px 12px 14px 16px',
            borderRight: hasTimer ? '1px solid #EDE4D4' : 'none',
            display: 'flex', alignItems: 'center',
            minHeight: LQ_H, overflow: 'hidden',
          }}>
            <div>
              {isResting && nextStepName && (
                <p style={{
                  fontSize: 11, fontWeight: 500,
                  color: '#B09878', margin: '0 0 6px 0',
                  letterSpacing: '0.05em', textTransform: 'uppercase',
                }}>
                  {t('rest.nextUpLabel', { defaultValue: 'Next up:' })}
                </p>
              )}
              <h2
                data-testid="exercise-name"
                style={{
                  fontSize: 28, fontWeight: 400,
                  color: '#2C2018', lineHeight: 1.1, margin: 0,
                  display: '-webkit-box',
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                } as React.CSSProperties}
              >
                {isResting && nextStepName
                  ? nextStepSide
                    ? `${nextStepName}，${nextStepSide === 'left' ? t('rest.sideLeft', { defaultValue: 'Left' }) : t('rest.sideRight', { defaultValue: 'Right' })}`
                    : nextStepName
                  : displayName}
                {displayedReps ? (
                  <span data-testid="reps-label" style={{ color: '#B09878', fontWeight: 400 }}>
                    {' '}{t('exerciseInfo.reps', { count: displayedReps })}
                  </span>
                ) : null}
              </h2>
            </div>
          </div>
        )}

        {/* Timer — visible during both exercise and rest, centered when resting */}
        {hasTimer && (
          <div
            data-testid="step-timer-container"
            style={{
              position: 'relative', width: isResting ? '100%' : LQ_W, height: LQ_H,
              overflow: 'hidden',
              ...(isResting ? { display: 'flex', alignItems: 'center', justifyContent: 'center' } : {}),
            }}
          >
            {isResting ? (
              <div style={{ position: 'relative', width: LQ_W, height: LQ_H, overflow: 'hidden' }}>
                <LiquidFill
                  progress={progress}
                  remaining={timeRemaining!}
                  isLastThree={isLastThree}
                  w={LQ_W}
                  h={LQ_H}
                  fontSize={52}
                  fontWeight={400}
                />
              </div>
            ) : (
              <LiquidFill
                progress={progress}
                remaining={timeRemaining!}
                isLastThree={isLastThree}
                w={LQ_W}
                h={LQ_H}
                fontSize={52}
                fontWeight={400}
              />
            )}
          </div>
        )}
      </div>

      {/* Controls */}
      {(onPlay || onPause) && (
        <div style={{
          padding: '12px 16px',
          borderTop: '1px solid #EDE4D4',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
        }}>
          <button
            data-testid="prev-exercise-btn"
            onClick={onPrev}
            disabled={!canGoPrev}
            aria-label={tCommon('a11y.previousExercise')}
            style={{
              width: 36, height: 36, borderRadius: '50%',
              background: '#F3EDE3', border: '1px solid #DDD0BA', color: '#2C2018',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: canGoPrev ? 'pointer' : 'default',
              opacity: canGoPrev ? 0.45 : 0.2, transition: 'all .15s',
            }}
          >
            <SkipBack style={{ width: 15, height: 15 }} />
          </button>

          <button
            data-testid="play-pause-btn"
            data-state={isPlaying ? 'pause' : 'play'}
            onClick={isPlaying ? onPause : onPlay}
            aria-label={isPlaying ? tCommon('a11y.pauseWorkout') : tCommon('a11y.playWorkout')}
            style={{
              width: 52, height: 52, borderRadius: '50%',
              background: '#2C2018', border: 'none', color: '#F9F5EE',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', transition: 'all .15s',
              boxShadow: '0 4px 14px rgba(44,32,24,0.28)',
            }}
          >
            {isPlaying
              ? <Pause style={{ width: 18, height: 18, fill: '#F9F5EE' }} />
              : <Play style={{ width: 18, height: 18, fill: '#F9F5EE', marginLeft: 1 }} />}
          </button>

          <button
            data-testid="next-exercise-btn"
            onClick={onNext}
            disabled={!canGoNext}
            aria-label={tCommon('a11y.nextExercise')}
            style={{
              width: 36, height: 36, borderRadius: '50%',
              background: '#F3EDE3', border: '1px solid #DDD0BA', color: '#2C2018',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: canGoNext ? 'pointer' : 'default',
              opacity: canGoNext ? 0.45 : 0.2, transition: 'all .15s',
            }}
          >
            <SkipForward style={{ width: 15, height: 15 }} />
          </button>
        </div>
      )}
    </div>
  );
}
