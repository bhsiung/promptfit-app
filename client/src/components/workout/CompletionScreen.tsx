/**
 * CompletionScreen — Shown when workout is complete
 * Design: Luminous Minimal — celebratory but clean Apple style
 */

import { useState } from 'react';
import { Trophy, Flame, RotateCcw, LayoutGrid, Copy, Check, MessageCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { useLocalePath } from '@/contexts/LangContext';
import { track } from '@/lib/analytics';

interface CompletionScreenProps {
  totalSteps: number;
  caloriesBurned?: number;
  workoutTitle?: string;
  durationMin?: number;
  onRestart: () => void;
  onTalkToCoach?: () => void;
  className?: string;
}

function buildCoachSnippet(
  title: string | undefined,
  durationMin: number | undefined,
  totalSteps: number,
  caloriesBurned: number | undefined,
  t: (key: string, opts?: Record<string, unknown>) => string,
): string {
  const name = title ?? t('completion.snippetDefaultTitle');
  const dur = durationMin && durationMin > 0
    ? t('completion.snippetDuration', { min: durationMin })
    : t('completion.snippetQuickSession');
  const cal = caloriesBurned && caloriesBurned > 0 ? t('completion.snippetKcal', { kcal: Math.round(caloriesBurned) }) : '';
  return t('completion.snippetTemplate', { name, duration: dur, count: totalSteps, kcal: cal });
}

export function CompletionScreen({ totalSteps, caloriesBurned, workoutTitle, durationMin, onRestart, onTalkToCoach, className }: CompletionScreenProps) {
  const { t } = useTranslation('train');
  const lp = useLocalePath();
  const [copied, setCopied] = useState(false);
  const snippet = buildCoachSnippet(workoutTitle, durationMin, totalSteps, caloriesBurned, t);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      track('completion_copy_snippet');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement('textarea');
      textarea.value = snippet;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      track('completion_copy_snippet');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center text-center px-8 py-16',
        className,
      )}
    >
      {/* Trophy icon */}
      <div className="w-24 h-24 rounded-full bg-[#FFF9E6] flex items-center justify-center mb-6 shadow-[0_4px_24px_rgba(255,204,0,0.25)]">
        <Trophy className="w-12 h-12 text-[#FFCC00]" />
      </div>

      {/* Headline */}
      <h1 className="text-3xl font-bold text-[#1D1D1F] mb-2 tracking-tight">
        {t('completion.title')}
      </h1>
      <p className="text-[#6E6E73] text-base mb-1">
        {t(totalSteps !== 1 ? 'completion.crushed_plural' : 'completion.crushed', { count: totalSteps })}
      </p>
      {caloriesBurned !== undefined && caloriesBurned > 0 && (
        <div className="flex items-center gap-2 mb-4 px-5 py-2.5 rounded-full bg-[#FFF3E0] border border-[#FFCC00]/30">
          <Flame className="w-5 h-5 text-[#FF6B00]" />
          <span className="text-sm font-semibold text-[#FF6B00]">
            {t('completion.kcalBurned', { kcal: Math.round(caloriesBurned) })}
          </span>
          <span className="text-xs text-[#6E6E73]">{t('completion.basisNote')}</span>
        </div>
      )}
      <p className="text-[#6E6E73] text-sm mb-8">
        {t('completion.encouragement')}
      </p>

      {/* Coach snippet */}
      <div className="w-full max-w-xs mb-8">
        <p className="text-xs text-[#8B6F47] mb-2" style={{  }}>
          {t('completion.coachPrompt')}
        </p>
        <div
          className="relative rounded-xl border border-[#DDD0BA] bg-[#FDFAF5] px-4 py-3 text-left cursor-pointer transition-colors hover:bg-[#F3EDE3]"
          onClick={handleCopy}
        >
          <p className="text-sm text-[#2C2018] pr-8 leading-relaxed" style={{  }}>
            {snippet}
          </p>
          <div className="absolute top-3 right-3">
            {copied ? (
              <Check className="w-4 h-4 text-[#7A9070]" />
            ) : (
              <Copy className="w-4 h-4 text-[#B09878]" />
            )}
          </div>
        </div>
        <p className="text-[10px] text-[#B09878] mt-1.5" style={{  }}>
          {t('completion.coachPasteHint')}
        </p>
      </div>

      {/* Action buttons */}
      <div className="flex flex-col gap-3 w-full max-w-xs mb-10">
        <button
          onClick={onRestart}
          className={cn(
            'w-full px-8 py-3 rounded-full flex items-center justify-center gap-2',
            'bg-[#2C2018] text-white font-semibold text-base',
            'shadow-[0_4px_16px_rgba(44,32,24,0.25)]',
            'transition-all duration-150 hover:bg-[#3D2F22] hover:scale-105 active:scale-95',
          )}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {t('completion.restart')}
        </button>
        <a
          href={lp("/programs")}
          onClick={() => track('completion_browse_programs_click')}
          className={cn(
            'w-full px-8 py-3 rounded-full flex items-center justify-center gap-2',
            'bg-[#F3EDE3] text-[#2C2018] font-semibold text-base',
            'border border-[#DDD0BA]',
            'transition-all duration-150 hover:bg-[#EDE4D4] hover:scale-105 active:scale-95',
          )}
        >
          <LayoutGrid className="w-3.5 h-3.5" />
          {t('completion.browseMore')}
        </a>
        {onTalkToCoach && (
          <button
            onClick={() => {
              track('completion_talk_to_coach');
              onTalkToCoach();
            }}
            data-testid="talk-to-coach-btn"
            className={cn(
              'w-full px-8 py-3 rounded-full flex items-center justify-center gap-2',
              'bg-transparent text-[#8B6F47] font-medium text-sm',
              'border border-[#DDD0BA]',
              'transition-all duration-150 hover:bg-[#F3EDE3] hover:scale-105 active:scale-95',
            )}
          >
            <MessageCircle className="w-3.5 h-3.5" />
            {t('completion.talkToCoach')}
          </button>
        )}
      </div>

    </div>
  );
}
