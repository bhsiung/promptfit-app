/**
 * ExerciseAnimation — Displays exercise illustration with frame switching
 * Design: Luminous Minimal — clean white card with smooth opacity crossfade
 *
 * Mobile fix: Pixel/Android Chrome can skip CSS transitions on opacity changes
 * when the element is not composited. Using `will-change: opacity` + a GPU-
 * compositing hint (`translateZ(0)`) forces the browser to promote each frame
 * to its own compositing layer, ensuring transitions fire reliably on mobile.
 */

import { cn } from '@/lib/utils';
import { getActiveFrames, getExerciseFrames } from '@/lib/imageAssets';

const FALLBACK_URL = 'https://d2xsxph8kpxj0f.cloudfront.net/310519663298408851/XyFvSN3VK3nvaXR5w2ESua/push_up_frame1_mobile_1x_95235f5b.webp';

function handleImgError(e: React.SyntheticEvent<HTMLImageElement>) {
  const img = e.currentTarget;
  if (img.src !== FALLBACK_URL) img.src = FALLBACK_URL;
}

interface ExerciseAnimationProps {
  exerciseId: string;
  frameIndex: number; // 0..N-1
  isPlaying: boolean;
  side?: 'left' | 'right'; // for unilateral exercises
  className?: string;
  style?: React.CSSProperties;
}

export function ExerciseAnimation({
  exerciseId,
  frameIndex,
  isPlaying,
  side,
  className,
  style,
}: ExerciseAnimationProps) {
  const frames = getActiveFrames(exerciseId, side);
  const meta = getExerciseFrames(exerciseId, side);

  return (
    <div
      data-testid="exercise-animation"
      className={cn(
        'relative overflow-hidden rounded-3xl bg-white',
        'w-full h-full',
        className,
      )}
      style={style}
    >
      {/* Animated frames — cycle through all N frames */}
      {frames.map((frame, i) => (
        <img
          key={i}
          src={frame.mobile_1x}
          srcSet={`${frame.mobile_1x} 1x, ${frame.mobile_2x} 2x`}
          alt={`${exerciseId} frame ${i + 1}`}
          loading="eager"
          draggable={false}
          onError={handleImgError}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            padding: '2.5rem',
            willChange: 'opacity',
            transform: 'translateZ(0)',
            transition: 'opacity 250ms ease-in-out',
            opacity: frameIndex === i && isPlaying ? 1 : 0,
          }}
        />
      ))}
      {/* Static frame when paused — always visible, no transition */}
      <img
        src={frames[0].mobile_1x}
        srcSet={`${frames[0].mobile_1x} 1x, ${frames[0].mobile_2x} 2x`}
        alt={`${exerciseId} preview`}
        loading="eager"
        draggable={false}
        onError={handleImgError}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          padding: '2.5rem',
          transition: 'opacity 200ms ease-in-out',
          opacity: isPlaying ? 0 : 1,
          pointerEvents: 'none',
        }}
      />
      {/* Placeholder badge */}
      {meta.isPlaceholder && (
        <div className="absolute top-3 right-3 bg-[#F5F5F7] rounded-full px-2 py-0.5">
          <span className="text-[10px] font-medium text-[#6E6E73]">Preview</span>
        </div>
      )}
    </div>
  );
}
