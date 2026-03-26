/**
 * CompletionScreen — Shown when workout is complete
 * Design: Luminous Minimal — celebratory but clean Apple style
 */

import { Trophy, Flame, RotateCcw, LayoutGrid, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';
import { track } from '@/lib/analytics';

const GPT_URL = 'https://chatgpt.com/g/g-69a6a7084d3081919b2a1b8477087141-promptfit';

const PROMPT_EXAMPLES = [
  '"I have 10 minutes and a pair of dumbbells"',
  '"Help me train back — I have a bad knee"',
  '"Quick fat burn before work, no jumping"',
];

interface CompletionScreenProps {
  totalSteps: number;
  caloriesBurned?: number;
  onRestart: () => void;
  className?: string;
}

export function CompletionScreen({ totalSteps, caloriesBurned, onRestart, className }: CompletionScreenProps) {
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
        Workout Complete!
      </h1>
      <p className="text-[#6E6E73] text-base mb-1">
        You crushed {totalSteps} exercise{totalSteps !== 1 ? 's' : ''}.
      </p>
      {caloriesBurned !== undefined && caloriesBurned > 0 && (
        <div className="flex items-center gap-2 mb-4 px-5 py-2.5 rounded-full bg-[#FFF3E0] border border-[#FFCC00]/30">
          <Flame className="w-5 h-5 text-[#FF6B00]" />
          <span className="text-sm font-semibold text-[#FF6B00]">
            ~{Math.round(caloriesBurned)} kcal burned
          </span>
          <span className="text-xs text-[#6E6E73]">(70 kg basis)</span>
        </div>
      )}
      <p className="text-[#6E6E73] text-sm mb-8">
        Great job — keep up the momentum!
      </p>

      {/* Action buttons */}
      <div className="flex flex-col gap-3 w-full max-w-xs mb-10">
        <button
          onClick={onRestart}
          className={cn(
            'w-full px-8 py-3 rounded-full flex items-center justify-center gap-2',
            'bg-[#007AFF] text-white font-semibold text-base',
            'shadow-[0_4px_16px_rgba(0,122,255,0.3)]',
            'transition-all duration-150 hover:bg-[#0066DD] hover:scale-105 active:scale-95',
          )}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Restart Workout
        </button>
        <a
          href="/programs"
          onClick={() => track('completion_browse_programs_click')}
          className={cn(
            'w-full px-8 py-3 rounded-full flex items-center justify-center gap-2',
            'bg-[#F3EDE3] text-[#2C2018] font-semibold text-base',
            'border border-[#DDD0BA]',
            'transition-all duration-150 hover:bg-[#EDE4D4] hover:scale-105 active:scale-95',
          )}
        >
          <LayoutGrid className="w-3.5 h-3.5" />
          Browse More Workouts
        </a>
      </div>

      {/* GPT upsell */}
      <div className="w-full max-w-sm border-t border-[#E5E5EA] pt-8">
        <p style={{ fontFamily: "'Cormorant Garamond', serif" }} className="text-lg text-[#1D1D1F] mb-2">
          Want something tailored to you?
        </p>
        <p className="text-[#6E6E73] text-sm mb-4 leading-relaxed">
          Tell ChatGPT exactly what you need — time, muscles, equipment, intensity — and get a workout built just for you.
        </p>
        <div className="flex flex-col gap-1.5 mb-5">
          {PROMPT_EXAMPLES.map((example) => (
            <p key={example} className="text-xs text-[#8B6F47] italic">{example}</p>
          ))}
        </div>
        <a
          href={GPT_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track('completion_gpt_upsell_click')}
          className={cn(
            'inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full',
            'bg-[#2C2018] text-[#FDFAF5] font-medium text-sm',
            'transition-all duration-150 hover:bg-[#3D2E22] hover:scale-105 active:scale-95',
          )}
        >
          <ExternalLink className="w-3.5 h-3.5" />
          Build in ChatGPT
        </a>
      </div>
    </div>
  );
}
