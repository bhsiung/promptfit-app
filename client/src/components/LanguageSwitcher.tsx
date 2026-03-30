/**
 * LanguageSwitcher — Small language selector for the site header.
 * Design: Morning Linen — espresso text on surface, small and unobtrusive.
 */

import { useLang } from '@/contexts/LangContext';
import { SUPPORTED_LANGUAGES, localePath, type SupportedLanguage } from '@/lib/i18n';
import { useLocation } from 'wouter';

const LANG_LABELS: Record<SupportedLanguage, string> = {
  en: 'EN',
  'zh-TW': '中',
  'zh-CN': '简',
  ja: '日',
};

const CSS = `
  .lang-switcher {
    display: flex;
    gap: 2px;
    align-items: center;

    font-size: 11px;
    letter-spacing: 0.03em;
  }
  .lang-switcher a {
    color: #B09878;
    text-decoration: none;
    padding: 3px 6px;
    border-radius: 4px;
    transition: color 0.2s, background 0.2s;
  }
  .lang-switcher a:hover {
    color: #2C2018;
    background: #F3EDE3;
  }
  .lang-switcher a[aria-current="true"] {
    color: #2C2018;
    font-weight: 600;
    background: #F3EDE3;
  }
`;

export default function LanguageSwitcher() {
  const currentLang = useLang();
  const [location] = useLocation();

  return (
    <>
      <style>{CSS}</style>
      <nav className="lang-switcher" aria-label="Language">
        {SUPPORTED_LANGUAGES.map((lang) => (
          <a
            key={lang}
            href={localePath(lang, location)}
            aria-current={lang === currentLang ? 'true' : undefined}
            onClick={(e) => {
              // Force full page navigation to switch language context
              e.preventDefault();
              const target = localePath(lang, location);
              // Add ?lang= to bypass Accept-Language auto-redirect
              window.location.href = lang === 'en' ? `${target}${target.includes('?') ? '&' : '?'}lang=en` : target;
            }}
          >
            {LANG_LABELS[lang]}
          </a>
        ))}
      </nav>
    </>
  );
}
