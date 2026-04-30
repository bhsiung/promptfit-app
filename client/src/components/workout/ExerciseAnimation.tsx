/**
 * ExerciseAnimation — Displays exercise illustration with frame switching
 * Design: Luminous Minimal — clean white card with smooth opacity crossfade
 *
 * `size` prop controls which responsive tier is loaded:
 *   150 → sm_1x (150px) / sm_2x (300px) — library cards
 *   300 → md_1x (300px) / md_2x (600px) — detail / player mobile
 *   512 → lg_1x (512px) / lg_2x (1024px) — player desktop
 *
 * Mobile fix: Pixel/Android Chrome can skip CSS transitions on opacity changes
 * when the element is not composited. Using `will-change: opacity` + a GPU-
 * compositing hint (`translateZ(0)`) forces the browser to promote each frame
 * to its own compositing layer, ensuring transitions fire reliably on mobile.
 */

import { cn } from '@/lib/utils';
import { getActiveFrames, getExerciseFrames } from '@/lib/imageAssets';
import type { ExerciseFrameSet } from '@/lib/imageAssets';
import { useTranslation } from 'react-i18next';

// Local fallback — incline_push_up bilateral f1 at 300px
const FALLBACK_URL = '/images/exercises/incline_push_up_bilateral_f1_300.webp';

function handleImgError(e: React.SyntheticEvent<HTMLImageElement>) {
  const img = e.currentTarget;
  if (img.src !== FALLBACK_URL) img.src = FALLBACK_URL;
}

/** Map size → [1x slot, 2x slot] */
function getSrcSetForSize(frame: ExerciseFrameSet, size: number): { src: string; srcSet: string } {
  if (size >= 512) {
    return { src: frame.lg_1x, srcSet: `${frame.lg_1x} 1x, ${frame.lg_2x} 2x` };
  }
  return { src: frame.md_1x, srcSet: `${frame.md_1x} 1x, ${frame.md_2x} 2x` };
}

/**
 * Resolve the active frame index, clamped to the rendered frames array.
 *
 * Why this exists: the animation card is reused during REST to preview the
 * next exercise. The parent (`useWorkoutPlayer`) cycles `frameIndex` based
 * on the CURRENT step's frame count, not the next step's. When the upcoming
 * exercise has fewer frames (most stretches are 1-frame stills), the raw
 * index can land on a slot no frame owns, so all frames render at opacity 0
 * and the card goes blank for half the cycle. The user reported this as
 * "frame 1 missing, only frame 2 shows" — a flicker that erases the
 * preview between rest beats.
 *
 * Modulo here keeps the resolved index inside `[0, framesLength)` even when
 * the caller's count is stale or mid-transition.
 */
export function resolveFrameIndex(rawIndex: number, framesLength: number): number {
  if (framesLength <= 0) return 0;
  if (framesLength === 1) return 0;
  // JS modulo on negatives can be negative — guard so we always land in range.
  const wrapped = ((rawIndex % framesLength) + framesLength) % framesLength;
  return wrapped;
}

interface ExerciseAnimationProps {
  exerciseId: string;
  frameIndex: number; // 0..N-1
  isPlaying: boolean;
  side?: 'left' | 'right'; // for unilateral exercises
  size?: number; // 300 | 512 — controls responsive tier
  className?: string;
  style?: React.CSSProperties;
}

export function ExerciseAnimation({
  exerciseId,
  frameIndex,
  isPlaying,
  side,
  size = 300,
  className,
  style,
}: ExerciseAnimationProps) {
  const { t: tp } = useTranslation('train');
  const frames = getActiveFrames(exerciseId, side);
  const meta = getExerciseFrames(exerciseId, side);
  const activeIndex = resolveFrameIndex(frameIndex, frames.length);

  return (
    <div
      data-testid="exercise-animation"
      className={cn(
        'relative overflow-hidden rounded-3xl bg-white w-full h-full',
        className,
      )}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        ...style,
      }}
    >
      {/* Animated frames — cycle through all N frames */}
      {frames.map((frame, i) => {
        const { src, srcSet } = getSrcSetForSize(frame, size);
        return (
          <img
            key={i}
            src={src}
            srcSet={srcSet}
            alt={`${exerciseId} frame ${i + 1}`}
            loading="eager"
            draggable={false}
            onError={handleImgError}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              maxWidth: '100%',
              maxHeight: '100%',
              objectFit: 'contain',
              padding: '2.5rem',
              willChange: 'opacity',
              transform: 'translateZ(0)',
              transition: 'opacity 250ms ease-in-out',
              opacity: activeIndex === i && isPlaying ? 1 : 0,
            }}
          />
        );
      })}
      {/* Static frame when paused — always visible, no transition */}
      {(() => {
        const { src, srcSet } = getSrcSetForSize(frames[0], size);
        return (
          <img
            src={src}
            srcSet={srcSet}
            alt={`${exerciseId} preview`}
            loading="eager"
            draggable={false}
            onError={handleImgError}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              maxWidth: '100%',
              maxHeight: '100%',
              objectFit: 'contain',
              padding: '2.5rem',
              transition: 'opacity 200ms ease-in-out',
              opacity: isPlaying ? 0 : 1,
              pointerEvents: 'none',
            }}
          />
        );
      })()}
      {/* Placeholder badge */}
      {meta.isPlaceholder && (
        <div className="absolute top-3 right-3 bg-[#F5F5F7] rounded-full px-2 py-0.5">
          <span className="text-[10px] font-medium text-[#6E6E73]">{tp('exerciseInfo.preview')}</span>
        </div>
      )}
    </div>
  );
}
