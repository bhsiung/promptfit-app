/**
 * SiteHeader — Shared sticky header for Home, Programs, Library pages
 * Design: Morning Linen — frosted glass, logo + nav
 */

import { LayoutGrid, BookOpen, ExternalLink, LogIn, LogOut, Dumbbell } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import SiteLogo from './SiteLogo';
import { useLocalePath } from '@/contexts/LangContext';
import { track } from '@/lib/analytics';
import { useAuth } from '@/contexts/AuthContext';

const GPT_URL = 'https://chatgpt.com/g/g-69a6a7084d3081919b2a1b8477087141-promptfit';

const CSS = `
  .site-header {
    background: rgba(249,245,238,0.94);
    backdrop-filter: blur(14px);
    border-bottom: 1px solid #DDD0BA;
    position: sticky;
    top: 0;
    z-index: 100;
    padding: 14px 48px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .site-header-nav {
    display: flex;
    gap: 28px;
    align-items: center;
  }
  .site-header-nav-mobile {
    display: none;
  }
  .site-header-link {

    font-weight: 400;
    font-size: 13px;
    letter-spacing: 0.05em;
    color: #7D6340;
    text-decoration: none;
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }
  .site-header-link:hover {
    color: #2C2018;
  }
  .site-header-cta {
    background: #2C2018;
    color: #F9F5EE;
    border-radius: 8px;
    padding: 8px 20px;

    font-size: 12px;
    font-weight: 500;
    letter-spacing: 0.07em;
    text-decoration: none;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
  }
  .site-header-auth-link {
    font-weight: 400;
    font-size: 13px;
    letter-spacing: 0.05em;
    color: #7D6340;
    text-decoration: none;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    background: none;
    border: none;
    cursor: pointer;
    padding: 0;
    font-family: inherit;
  }
  .site-header-auth-link:hover {
    color: #2C2018;
  }
  .site-header-icon-link {
    display: none;
  }
  @media (max-width: 680px) {
    .site-header {
      padding: 12px 20px;
    }
    .site-header-nav {
      display: none;
    }
    .site-header-nav-mobile {
      display: flex;
      gap: 4px;
      align-items: center;
    }
    .site-header-icon-link {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      border-radius: 10px;
      color: #7D6340;
      text-decoration: none;
      transition: background 0.15s;
    }
    .site-header-icon-link:hover,
    .site-header-icon-link:active {
      background: rgba(139,111,71,0.1);
      color: #2C2018;
    }
  }
`;

export default function SiteHeader() {
  const { t } = useTranslation('common');
  const { t: ta } = useTranslation('auth');
  const lp = useLocalePath();
  const { isAuthenticated, isLoading, logout } = useAuth();

  return (
    <>
      <style>{CSS}</style>
      <header className="site-header">
        <SiteLogo />
        {/* Desktop nav — order is intentional:
         *    Programs → Library → [auth links] → primary CTA
         *  Auth sits second-from-last so the primary CTA stays the rightmost
         *  visual anchor (highest contrast = most discoverable click target). */}
        <nav className="site-header-nav">
          <a href={lp('/programs')} className="site-header-link"><LayoutGrid style={{ width: 14, height: 14 }} />{t('nav.programs')}</a>
          <a href={lp('/library')} className="site-header-link"><BookOpen style={{ width: 14, height: 14 }} />{t('nav.library')}</a>
          {!isLoading && (
            isAuthenticated ? (
              <button onClick={logout} className="site-header-auth-link">
                <LogOut style={{ width: 14, height: 14 }} />{ta('logout')}
              </button>
            ) : (
              <>
                <a href={lp('/signup')} className="site-header-auth-link">
                  {ta('signup')}
                </a>
                <a href={lp('/login')} className="site-header-auth-link">
                  <LogIn style={{ width: 14, height: 14 }} />{ta('login')}
                </a>
              </>
            )
          )}
          {/* Primary CTA — last item, highest visual weight. Logged-in users
           *  get the Train shortcut; logged-out users get the ChatGPT path. */}
          {isAuthenticated ? (
            <a
              href={lp('/train')}
              onClick={() => track('cta_open_chatgpt_click', { location: 'header_train' })}
              className="site-header-cta"
            ><Dumbbell style={{ width: 12, height: 12 }} />{t('nav.train')}</a>
          ) : (
            <a
              href={GPT_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('cta_open_chatgpt_click', { location: 'header' })}
              className="site-header-cta"
            ><ExternalLink style={{ width: 12, height: 12 }} />{t('nav.openInChatGPT')}</a>
          )}
        </nav>
        {/* Mobile nav — icon-only to avoid logo overflow. Same ordering rule:
         *  auth icon sits second-from-last, CTA stays rightmost. */}
        <nav className="site-header-nav-mobile" aria-label={t('nav.mainNav')}>
          <a href={lp('/programs')} className="site-header-icon-link" aria-label={t('nav.programs')}>
            <LayoutGrid style={{ width: 20, height: 20 }} />
          </a>
          <a href={lp('/library')} className="site-header-icon-link" aria-label={t('nav.library')}>
            <BookOpen style={{ width: 20, height: 20 }} />
          </a>
          {!isLoading && (
            isAuthenticated ? (
              <button onClick={logout} className="site-header-icon-link" aria-label={ta('logout')} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <LogOut style={{ width: 20, height: 20 }} />
              </button>
            ) : (
              <a href={lp('/login')} className="site-header-icon-link" aria-label={ta('login')}>
                <LogIn style={{ width: 20, height: 20 }} />
              </a>
            )
          )}
          {isAuthenticated ? (
            <a
              href={lp('/train')}
              onClick={() => track('cta_open_chatgpt_click', { location: 'header_mobile_train' })}
              className="site-header-icon-link"
              aria-label={t('nav.train')}
            >
              <Dumbbell style={{ width: 20, height: 20 }} />
            </a>
          ) : (
            <a
              href={GPT_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('cta_open_chatgpt_click', { location: 'header_mobile' })}
              className="site-header-icon-link"
              aria-label={t('nav.openInChatGPT')}
            >
              <ExternalLink style={{ width: 20, height: 20 }} />
            </a>
          )}
        </nav>
      </header>
    </>
  );
}
