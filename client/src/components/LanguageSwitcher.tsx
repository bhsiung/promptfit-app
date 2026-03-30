/**
 * LanguageSwitcher — Segmented control with sliding pill indicator + globe icon
 * Design: Matches VoicePicker style — Morning Linen sliding pill
 */

import { Globe } from 'lucide-react';
import { useLang } from '@/contexts/LangContext';
import { SUPPORTED_LANGUAGES, localePath, type SupportedLanguage } from '@/lib/i18n';
import { useLocation } from 'wouter';

const LANG_LABELS: Record<SupportedLanguage, string> = {
  en: 'EN',
  'zh-TW': '繁中',
  'zh-CN': '简中',
  ja: '日本',
};

export default function LanguageSwitcher() {
  const currentLang = useLang();
  const [location] = useLocation();
  const activeIndex = SUPPORTED_LANGUAGES.indexOf(currentLang);

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      <Globe style={{ width: 13, height: 13, color: '#B09878', flexShrink: 0 }} />
      <nav
        role="radiogroup"
        aria-label="Language"
        style={{
          position: 'relative',
          display: 'inline-flex',
          borderRadius: 9999,
          padding: 2,
          background: 'rgba(221,208,186,0.4)',
        }}
      >
        {/* Sliding pill indicator */}
        <div
          style={{
            position: 'absolute',
            top: 2,
            bottom: 2,
            width: `calc(${100 / SUPPORTED_LANGUAGES.length}% - 1px)`,
            transform: `translateX(calc(${activeIndex * 100}% + ${activeIndex}px))`,
            background: '#FDFAF5',
            borderRadius: 9999,
            boxShadow: '0 1px 3px rgba(44,32,24,0.1)',
            transition: 'transform 200ms ease-out',
          }}
        />
        {SUPPORTED_LANGUAGES.map((lang) => {
          const isActive = lang === currentLang;
          return (
            <a
              key={lang}
              href={localePath(lang, location)}
              role="radio"
              aria-checked={isActive}
              aria-label={lang}
              onClick={(e) => {
                e.preventDefault();
                const target = localePath(lang, location);
                window.location.href = lang === 'en' ? `${target}${target.includes('?') ? '&' : '?'}lang=en` : target;
              }}
              style={{
                position: 'relative',
                zIndex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '4px 0',
                width: 40,
                borderRadius: 9999,
                fontFamily: "'Outfit', sans-serif",
                fontSize: 11,
                fontWeight: isActive ? 600 : 400,
                color: isActive ? '#2C2018' : '#B09878',
                textDecoration: 'none',
                transition: 'color 200ms',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {LANG_LABELS[lang]}
            </a>
          );
        })}
      </nav>
    </div>
  );
}
