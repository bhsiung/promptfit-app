/**
 * MusicToggle — minimal pill button that toggles workout background music on/off.
 * Sits next to VoicePicker in the Train header. Persisted via setMusicMode().
 */

import { Music, Music2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import type { MusicMode } from '@/lib/musicMode';
import { setMusicMode } from '@/lib/musicMode';

interface MusicToggleProps {
  mode: MusicMode;
  onChange: (mode: MusicMode) => void;
}

export function MusicToggle({ mode, onChange }: MusicToggleProps) {
  const { t } = useTranslation('common');
  const isOn = mode === 'on';
  const Icon = isOn ? Music : Music2;
  const label = isOn ? t('music.on') : t('music.off');

  const handleClick = () => {
    const next: MusicMode = isOn ? 'off' : 'on';
    setMusicMode(next);
    onChange(next);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={isOn}
      aria-label={label}
      title={label}
      className={cn(
        'flex items-center justify-center rounded-full transition-colors duration-200',
        'w-8 h-8',
      )}
      style={{
        background: isOn ? 'rgba(221,208,186,0.4)' : 'transparent',
        color: isOn ? '#2C2018' : '#B09878',
        border: isOn ? 'none' : '1px solid rgba(176,152,120,0.3)',
      }}
    >
      <Icon className="w-3.5 h-3.5" strokeWidth={isOn ? 2 : 1.5} />
    </button>
  );
}
