/**
 * SiteHeader — Shared sticky header for Home, Programs, Library pages
 * Design: Morning Linen — frosted glass, logo + nav
 */

import { LayoutGrid, BookOpen, ExternalLink } from 'lucide-react';
import SiteLogo from './SiteLogo';
import { track } from '@/lib/analytics';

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
    font-family: 'Outfit', sans-serif;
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
    font-family: 'Outfit', sans-serif;
    font-size: 12px;
    font-weight: 500;
    letter-spacing: 0.07em;
    text-decoration: none;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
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
  return (
    <>
      <style>{CSS}</style>
      <header className="site-header">
        <SiteLogo />
        {/* Desktop nav */}
        <nav className="site-header-nav">
          <a href="/programs" className="site-header-link"><LayoutGrid style={{ width: 14, height: 14 }} />Programs</a>
          <a href="/library" className="site-header-link"><BookOpen style={{ width: 14, height: 14 }} />Library</a>
          <a
            href={GPT_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track('cta_open_chatgpt_click', { location: 'header' })}
            className="site-header-cta"
          ><ExternalLink style={{ width: 12, height: 12 }} />Talk to Your Coach</a>
        </nav>
        {/* Mobile nav — icon-only to avoid logo overflow */}
        <nav className="site-header-nav-mobile" aria-label="Main navigation">
          <a href="/programs" className="site-header-icon-link" aria-label="Programs">
            <LayoutGrid style={{ width: 20, height: 20 }} />
          </a>
          <a href="/library" className="site-header-icon-link" aria-label="Exercise Library">
            <BookOpen style={{ width: 20, height: 20 }} />
          </a>
          <a
            href={GPT_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track('cta_open_chatgpt_click', { location: 'header_mobile' })}
            className="site-header-icon-link"
            aria-label="Talk to your AI coach"
          >
            <ExternalLink style={{ width: 20, height: 20 }} />
          </a>
        </nav>
      </header>
    </>
  );
}
