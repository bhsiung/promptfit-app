/**
 * TimerBar — Horizontal progress bar with countdown number
 * Design: Morning Linen — warm tan track, espresso text
 */

import { cn } from '@/lib/utils';

interface TimerBarProps {
  timeRemaining: number;
  totalTime: number;
  isLastThree: boolean;
  mode: 'timer' | 'reps';
  className?: string;
}

export function TimerBar({ timeRemaining, totalTime, isLastThree, mode, className }: TimerBarProps) {
  const progress = totalTime > 0 ? Math.max(0, Math.min(1, timeRemaining / totalTime)) : 1;
  const elapsed = totalTime - timeRemaining;
  const unit = 's';
  const trackColor = isLastThree ? '#C04A35' : '#8B6F47';

  return (
    <div className={cn('w-full', className)}>
      {/* Labels row */}
      <div className="flex items-center justify-between mb-1.5">
        <span style={{
          fontFamily: "'Outfit', sans-serif", fontSize: 11, fontWeight: 500,
          color: isLastThree ? '#C04A35' : '#B09878',
        }}>
          {elapsed}{unit}
        </span>

        {/* Big countdown */}
        <span style={{
          fontFamily: "'Cormorant Garamond', serif", fontSize: 26, fontWeight: 400,
          lineHeight: 1, letterSpacing: '-0.01em',
          color: isLastThree ? '#C04A35' : '#2C2018',
          animation: isLastThree ? 'pulse 1s infinite' : 'none',
        }}>
          {timeRemaining}
          <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 12, fontWeight: 300, color: '#B09878', marginLeft: 2 }}>{unit}</span>
        </span>

        <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, color: '#C4A882' }}>
          {totalTime}{unit}
        </span>
      </div>

      {/* Progress track */}
      <div className="relative h-1 rounded-full overflow-hidden" style={{ background: '#E8DECE' }}>
        {/* Filled (elapsed) */}
        <div
          className="absolute inset-y-0 left-0 rounded-full transition-all duration-1000 ease-linear"
          style={{ width: `${(1 - progress) * 100}%`, backgroundColor: trackColor }}
        />
        {/* Playhead dot */}
        <div
          className="absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full border-2 border-white transition-all duration-1000 ease-linear"
          style={{ left: `calc(${(1 - progress) * 100}% - 5px)`, backgroundColor: trackColor }}
        />
      </div>
    </div>
  );
}
