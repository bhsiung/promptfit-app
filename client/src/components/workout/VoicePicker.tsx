/**
 * VoicePicker — TTS voice selector + mute toggle, combined in one gear popover
 * Design: Luminous Minimal — compact settings in header
 *
 * Current voice: Nova (OpenAI pre-generated MP3 clips, /audio/tts/)
 * The voice list is kept for future multi-voice support — new voices can be
 * added here when additional MP3 clip sets are generated.
 */

import { useState, useRef, useEffect } from 'react';
import { Settings2, Volume2, VolumeX } from 'lucide-react';
import { cn } from '@/lib/utils';
import { isMuted, setMuted } from '@/lib/tts';

// ─── Available pre-generated voices ──────────────────────────────────────────
// Add entries here when new OpenAI TTS clip sets are generated.
const AVAILABLE_VOICES = [
  { id: 'nova', label: 'Nova', provider: 'OpenAI', quality: '★★★' },
];

const DEFAULT_VOICE_ID = 'nova';

export function VoicePicker() {
  const [open, setOpen] = useState(false);
  const [muted, setMutedState] = useState(() => isMuted());
  const popoverRef = useRef<HTMLDivElement>(null);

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
          'text-[#6E6E73] hover:text-[#007AFF] hover:bg-[#007AFF]/10',
          'transition-colors',
          open && 'text-[#007AFF] bg-[#007AFF]/10',
          muted && !open && 'text-[#FF3B30]',
        )}
      >
        <Settings2 className="w-4 h-4" />
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Voice settings"
          className="absolute right-0 top-10 z-50 w-72 bg-white rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.14)] border border-[#F0F0F5] overflow-hidden"
        >
          {/* Mute toggle row */}
          <div className="px-4 py-3 border-b border-[#F0F0F5]">
            <button
              onClick={handleToggleMute}
              aria-label={muted ? 'Unmute voice' : 'Mute voice'}
              aria-pressed={!muted}
              className={cn(
                'w-full flex items-center justify-between rounded-xl px-3 py-2.5',
                'transition-colors',
                muted ? 'bg-[#FF3B30]/8 hover:bg-[#FF3B30]/14' : 'bg-[#F5F5F7] hover:bg-[#EBEBF0]',
              )}
            >
              <div className="flex items-center gap-2.5">
                {muted
                  ? <VolumeX className="w-4 h-4 text-[#FF3B30]" />
                  : <Volume2 className="w-4 h-4 text-[#007AFF]" />
                }
                <span className={cn(
                  'text-sm font-medium',
                  muted ? 'text-[#FF3B30]' : 'text-[#1D1D1F]',
                )}>
                  {muted ? 'Voice Off — tap to unmute' : 'Voice On'}
                </span>
              </div>
              {/* Toggle pill */}
              <div className={cn(
                'w-12 h-8 rounded-full transition-colors relative flex-shrink-0',
                muted ? 'bg-[#E5E5EA]' : 'bg-[#34C759]',
              )}>
                <div className={cn(
                  'absolute top-1 w-6 h-6 bg-white rounded-full shadow-sm transition-transform',
                  muted ? 'translate-x-1' : 'translate-x-5',
                )} />
              </div>
            </button>
          </div>

          {/* Voice list */}
          <div className="px-4 pt-2.5 pb-1">
            <p className="text-[10px] font-semibold text-[#AEAEB2] uppercase tracking-wider">Voice</p>
            <p className="text-[10px] text-[#C7C7CC] mt-0.5">★★★ = neural / pre-generated</p>
          </div>
          <div className="pb-2">
            {AVAILABLE_VOICES.map(voice => (
              <div
                key={voice.id}
                className="flex items-center justify-between px-4 py-2.5 bg-[#007AFF]/8"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-[#007AFF] truncate">{voice.label}</p>
                  <p className="text-[10px] text-[#AEAEB2] truncate">{voice.provider} · en-US</p>
                </div>
                <span className="text-[10px] text-[#007AFF] ml-2 flex-shrink-0">{voice.quality}</span>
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
