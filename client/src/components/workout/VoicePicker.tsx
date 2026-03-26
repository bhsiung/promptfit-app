/**
 * VoicePicker — TTS voice selector + mute toggle + voice mode, combined in one gear popover
 * Design: Morning Linen — compact settings in header
 *
 * Current voice: Nova (OpenAI pre-generated MP3 clips, /audio/tts/)
 * Voice mode: Default (minimal) or Encouraging (coach-like)
 */

import { useState, useRef, useEffect } from 'react';
import { Settings2, Volume2, VolumeX } from 'lucide-react';
import { cn } from '@/lib/utils';
import { isMuted, setMuted } from '@/lib/tts';
import type { VoiceMode } from '@/lib/voiceMode';
import { getVoiceMode, setVoiceMode } from '@/lib/voiceMode';

// ─── Available pre-generated voices ──────────────────────────────────────────
// Add entries here when new OpenAI TTS clip sets are generated.
const AVAILABLE_VOICES = [
  { id: 'nova', label: 'Nova', provider: 'OpenAI', quality: '\u2605\u2605\u2605' },
];

const DEFAULT_VOICE_ID = 'nova';

interface VoicePickerProps {
  /** Current voice mode */
  voiceMode?: VoiceMode;
  /** Callback when voice mode changes */
  onVoiceModeChange?: (mode: VoiceMode) => void;
}

export function VoicePicker({ voiceMode, onVoiceModeChange }: VoicePickerProps = {}) {
  const [open, setOpen] = useState(false);
  const [muted, setMutedState] = useState(() => isMuted());
  const [localMode, setLocalMode] = useState<VoiceMode>(() => getVoiceMode());
  const popoverRef = useRef<HTMLDivElement>(null);

  // Use controlled mode if provided, otherwise use local state
  const activeMode = voiceMode ?? localMode;

  const handleModeChange = (mode: VoiceMode) => {
    setVoiceMode(mode);
    setLocalMode(mode);
    onVoiceModeChange?.(mode);
  };

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  // Close on Escape + focus trap (Tab/Shift+Tab cycle within popover)
  useEffect(() => {
    if (!open || !popoverRef.current) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); return; }
      if (e.key !== 'Tab') return;
      const focusable = popoverRef.current!.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    };
    document.addEventListener('keydown', handler);
    // Auto-focus first element when opened
    const focusable = popoverRef.current.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (focusable.length > 0) focusable[0].focus();
    return () => document.removeEventListener('keydown', handler);
  }, [open]);

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    setMutedState(next);
  };

  return (
    <div className="relative" ref={popoverRef}>
      {/* Gear button */}
      <button
        onClick={() => setOpen(v => !v)}
        aria-label="Voice settings"
        className={cn(
          'w-8 h-8 rounded-full flex items-center justify-center',
          'text-[#B09878] hover:text-[#8B6F47] hover:bg-[#F3EDE3]',
          'transition-colors',
          open && 'text-[#8B6F47] bg-[#F3EDE3]',
          muted && !open && 'text-[#C04A35]',
        )}
      >
        <Settings2 className="w-4 h-4" />
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Voice settings"
          className="absolute right-0 top-10 z-50 w-72 rounded-2xl shadow-[0_8px_32px_rgba(44,32,24,0.12)] overflow-hidden"
          style={{ background: '#FDFAF5', border: '1px solid #DDD0BA' }}
        >
          {/* Mute toggle row */}
          <div className="px-4 py-3" style={{ borderBottom: '1px solid #EDE4D4' }}>
            <button
              onClick={handleToggleMute}
              aria-label={muted ? 'Unmute voice' : 'Mute voice'}
              aria-pressed={!muted}
              className={cn(
                'w-full flex items-center justify-between rounded-xl px-3 py-2.5',
                'transition-colors',
              )}
              style={{
                background: muted ? 'rgba(192,74,53,0.08)' : '#F3EDE3',
              }}
            >
              <div className="flex items-center gap-2.5">
                {muted
                  ? <VolumeX className="w-4 h-4 text-[#C04A35]" />
                  : <Volume2 className="w-4 h-4 text-[#8B6F47]" />
                }
                <span
                  className="text-sm font-medium"
                  style={{
                    fontFamily: "'Outfit', sans-serif",
                    color: muted ? '#C04A35' : '#2C2018',
                  }}
                >
                  {muted ? 'Voice Off' : 'Voice On'}
                </span>
              </div>
              {/* Toggle pill */}
              <div className={cn(
                'w-12 h-8 rounded-full transition-colors relative flex-shrink-0',
              )} style={{ background: muted ? '#DDD0BA' : '#7A9070' }}>
                <div className={cn(
                  'absolute top-1 w-6 h-6 bg-white rounded-full shadow-sm transition-transform',
                  muted ? 'translate-x-1' : 'translate-x-5',
                )} />
              </div>
            </button>
          </div>

          {/* Voice mode toggle */}
          <div className="px-4 pt-3 pb-2" style={{ borderBottom: '1px solid #EDE4D4' }}>
            <p
              className="text-[10px] font-semibold uppercase tracking-wider mb-2"
              style={{ color: '#B09878', fontFamily: "'Outfit', sans-serif", letterSpacing: '0.12em' }}
            >
              Coaching Style
            </p>
            <div
              className="flex rounded-xl overflow-hidden"
              style={{ border: '1px solid #DDD0BA', background: '#F3EDE3' }}
              role="radiogroup"
              aria-label="Voice coaching style"
            >
              <button
                role="radio"
                aria-checked={activeMode === 'default'}
                onClick={() => handleModeChange('default')}
                className="flex-1 py-2 text-xs font-medium transition-colors"
                style={{
                  fontFamily: "'Outfit', sans-serif",
                  background: activeMode === 'default' ? '#2C2018' : 'transparent',
                  color: activeMode === 'default' ? '#F9F5EE' : '#B09878',
                  borderRadius: activeMode === 'default' ? 10 : 0,
                }}
              >
                Default
              </button>
              <button
                role="radio"
                aria-checked={activeMode === 'encouraging'}
                onClick={() => handleModeChange('encouraging')}
                className="flex-1 py-2 text-xs font-medium transition-colors"
                style={{
                  fontFamily: "'Outfit', sans-serif",
                  background: activeMode === 'encouraging' ? '#2C2018' : 'transparent',
                  color: activeMode === 'encouraging' ? '#F9F5EE' : '#B09878',
                  borderRadius: activeMode === 'encouraging' ? 10 : 0,
                }}
              >
                Encouraging
              </button>
            </div>
            <p
              className="text-[10px] mt-1.5"
              style={{ color: '#B09878', fontFamily: "'Outfit', sans-serif" }}
            >
              {activeMode === 'default'
                ? 'Minimal cues: exercise names + countdown'
                : 'Coach-like: tips, encouragement, and celebration'
              }
            </p>
          </div>

          {/* Voice list */}
          <div className="px-4 pt-2.5 pb-1">
            <p
              className="text-[10px] font-semibold uppercase tracking-wider"
              style={{ color: '#B09878', fontFamily: "'Outfit', sans-serif", letterSpacing: '0.12em' }}
            >
              Voice
            </p>
          </div>
          <div className="pb-2">
            {AVAILABLE_VOICES.map(voice => (
              <div
                key={voice.id}
                className="flex items-center justify-between px-4 py-2.5"
                style={{ background: 'rgba(139,111,71,0.06)' }}
              >
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate" style={{ color: '#8B6F47', fontFamily: "'Outfit', sans-serif" }}>{voice.label}</p>
                  <p className="text-[10px] truncate" style={{ color: '#B09878', fontFamily: "'Outfit', sans-serif" }}>{voice.provider} · en-US</p>
                </div>
                <span className="text-[10px] ml-2 flex-shrink-0" style={{ color: '#8B6F47' }}>{voice.quality}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Keep MuteButton export for backward compat but make it a no-op wrapper
// (WorkoutPlayer still imports it; we'll clean up the import separately)
export function MuteButton() {
  return null;
}
