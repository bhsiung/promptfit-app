/**
 * Footer — Global footer for all public pages
 * Design: Morning Linen
 */

import { useLocation } from 'wouter';
import { useTranslation } from 'react-i18next';
import { useLocalePath } from '@/contexts/LangContext';
import LanguageSwitcher from './LanguageSwitcher';

export default function Footer() {
  const [location] = useLocation();
  const { t } = useTranslation('common');
  const lp = useLocalePath();
  const year = new Date().getFullYear();

  const links: [string, string][] = [
    [t('footer.about'), lp('/about')],
    [t('footer.mcp', { defaultValue: 'MCP' }), lp('/mcp-guide')],
    [t('footer.privacy'), lp('/privacy')],
    [t('footer.terms'), lp('/terms')],
  ];

  return (
    <footer style={{ borderTop: '1px solid #DDD0BA', background: '#F3EDE3' }}>
      <div style={{
        maxWidth: 1100, margin: '0 auto', padding: '20px 40px',
        display: 'flex', flexDirection: 'row', alignItems: 'center',
        justifyContent: 'space-between', gap: 12, flexWrap: 'wrap',
      }}>
        <p suppressHydrationWarning style={{
          fontSize: 12,
          color: '#7D6340', fontWeight: 300,
        }}>
          {t('footer.copyright', { year })}
        </p>
        <nav style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          {links.map(([label, href]) => (
            <a
              key={href}
              href={href}
              aria-current={location === href ? 'page' : undefined}
              style={{
                fontSize: 12,
                color: '#7D6340', textDecoration: 'none',
                transition: 'color .2s',
              }}
              onMouseEnter={e => (e.currentTarget.style.color = '#2C2018')}
              onMouseLeave={e => (e.currentTarget.style.color = '#7D6340')}
            >
              {label}
            </a>
          ))}
          <LanguageSwitcher />
        </nav>
      </div>
    </footer>
  );
}
