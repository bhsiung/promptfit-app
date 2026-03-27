/**
 * VoicePicker — Inline 3-option segmented control for voice mode
 * Design: Morning Linen — subtle sliding pill indicator
 *
 * Modes: Mute (no audio) → Normal (names + countdown) → Encouraging (coach-like)
 */

import { VolumeX, Volume2, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { cancelSpeech } from '@/lib/tts';
import type { VoiceMode } from '@/lib/voiceMode';
import { getVoiceMode, setVoiceMode } from '@/lib/voiceMode';
import { useState } from 'react';

const MODES: { value: VoiceMode; icon: typeof VolumeX; label: string }[] = [
  { value: 'mute', icon: VolumeX, label: 'Mute' },
  { value: 'default', icon: Volume2, label: 'Normal' },
  { value: 'encouraging', icon: Sparkles, label: 'Coach' },
];

interface VoicePickerProps {
  voiceMode?: VoiceMode;
  onVoiceModeChange?: (mode: VoiceMode) => void;
}

export function VoicePicker({ voiceMode, onVoiceModeChange }: VoicePickerProps) {
  const [localMode, setLocalMode] = useState<VoiceMode>(() => getVoiceMode());
  const activeMode = voiceMode ?? localMode;
  const activeIndex = MODES.findIndex(m => m.value === activeMode);

  const handleChange = (mode: VoiceMode) => {
    setVoiceMode(mode);
    setLocalMode(mode);
    onVoiceModeChange?.(mode);
    if (mode === 'mute') cancelSpeech();
  };

  return (
    <div
      className="relative flex rounded-full p-0.5"
      style={{ background: 'rgba(221,208,186,0.4)' }}
      role="radiogroup"
      aria-label="Voice mode"
    >
      {/* Sliding indicator */}
      <div
        className="absolute top-0.5 bottom-0.5 rounded-full transition-transform duration-200 ease-out"
        style={{
          width: `calc(${100 / MODES.length}% - 1px)`,
          transform: `translateX(calc(${activeIndex * 100}% + ${activeIndex}px))`,
          background: '#FDFAF5',
          boxShadow: '0 1px 3px rgba(44,32,24,0.1)',
        }}
      />
      {MODES.map(({ value, icon: Icon, label }) => {
        const isActive = activeMode === value;
        return (
          <button
            key={value}
            role="radio"
            aria-checked={isActive}
            aria-label={label}
            onClick={() => handleChange(value)}
            className={cn(
              'relative z-10 flex items-center gap-1 px-2.5 py-1.5 rounded-full transition-colors duration-200',
              'sm:px-3',
            )}
            style={{
              fontFamily: "'Outfit', sans-serif",
              fontSize: 11,
              fontWeight: isActive ? 500 : 400,
              color: isActive
                ? (value === 'mute' ? '#C04A35' : '#2C2018')
                : '#B09878',
            }}
          >
            <Icon className="w-3 h-3" />
            <span className="hidden sm:inline">{label}</span>
          </button>
        );
      })}
    </div>
  );
}

// Backward compat — Player.tsx imports this, will clean up separately
export function MuteButton() {
  return null;
}
