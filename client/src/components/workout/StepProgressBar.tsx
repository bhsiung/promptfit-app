/**
 * StepProgressBar — Shows progress through workout steps
 * Design: Morning Linen — warm tan dots / bar
 */

import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

interface StepProgressBarProps {
  totalSteps: number;
  currentStep: number;
  className?: string;
}

export function StepProgressBar({ totalSteps, currentStep, className }: StepProgressBarProps) {
  const { t: tp } = useTranslation('player');
  if (totalSteps <= 1) return null;

  if (totalSteps > 12) {
    const progress = totalSteps > 0 ? ((currentStep + 1) / totalSteps) * 100 : 0;
    return (
      <div className={cn('w-full', className)}>
        <div className="flex items-center justify-between mb-1.5">
          <span style={{ fontSize: 11, color: '#7D6340' }}>
            {tp('step.progress', { current: currentStep + 1, total: totalSteps })}
          </span>
          <span style={{ fontSize: 11, color: '#7D6340' }}>
            {Math.round(progress)}%
          </span>
        </div>
        <div className="h-1 rounded-full overflow-hidden" style={{ background: '#DDD0BA' }}>
          <div
            className="h-full rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progress}%`, background: '#7A5F3A' }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className={cn('flex items-center justify-center gap-1.5', className)}>
      {Array.from({ length: totalSteps }, (_, i) => (
        <div
          key={i}
          className="rounded-full transition-all duration-300"
          style={{
            width: i === currentStep ? 20 : 8,
            height: 8,
            background: i === currentStep
              ? '#7A5F3A'
              : i < currentStep
              ? 'rgba(139,111,71,0.35)'
              : '#DDD0BA',
          }}
        />
      ))}
    </div>
  );
}
