/**
 * Landing — Public-facing home page for PromptFit
 * Design: Morning Linen — Warm cream · Cormorant serif · Editorial
 */

import { useEffect, useState } from 'react';
import { LayoutGrid, Sparkles, ArrowRight, Copy, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Footer from '@/components/Footer';
import SiteHeader from '@/components/SiteHeader';
import { useLocalePath } from '@/contexts/LangContext';
import { useAuth } from '@/contexts/AuthContext';
import { track } from '@/lib/analytics';
import { EXERCISES } from '@/lib/exercises';

// Below-fold sections — imported statically so SSR renders the full page in one
// stream (no Suspense streaming gap between hero and bottom CTA, no CLS).
// Bundle size delta ~30KB min+gzip; acceptable for the UX/CLS win.
import WhatItIsSection from '@/components/home/WhatItIsSection';
import HowItWorksSection from '@/components/HowItWorksSection';
import SampleWorkoutSection from '@/components/home/SampleWorkoutSection';
import WhoItsForSection from '@/components/home/WhoItsForSection';
import TrustSignals from '@/components/home/TrustSignals';
import FAQSection from '@/components/home/FAQSection';

const MCP_START_PROMPT =
  'Read https://promptfit.coach/mcp-guide and use the PromptFit MCP server (https://promptfit.coach/mcp) to build me a 10-minute workout, then give me the play link.';

const CSS = `
  .home-header {
    position: sticky; top: 0; z-index: 200;
    display: flex; justify-content: space-between; align-items: center;
    padding: 18px 48px;
    background: rgba(249,245,238,0.92); backdrop-filter: blur(18px);
    border-bottom: 1px solid rgba(210,196,174,0.3);
  }
  .home-hero {
    text-align: center;
    padding: 120px 40px 96px;
    max-width: 900px;
    margin: 0 auto;
  }
  .home-cta-btns {
    display: flex; gap: 12px; flex-wrap: wrap;
    justify-content: center;
  }

  @media (max-width: 760px) {
    .home-header {
      padding: 14px 24px;
    }
    .home-header-nav-text {
      display: none;
    }
    .home-hero {
      padding: 72px 24px 56px;
    }
    .home-cta-btns {
      flex-direction: column;
    }
    .home-cta-btns a {
      text-align: center; justify-content: center;
    }
    .home-how-section {
      padding: 64px 24px !important;
    }
    .home-library-cta {
      padding: 64px 24px !important;
    }
    .home-browse-btn {
      color: #2C2018 !important;
      border-color: #2C2018 !important;
    }
  }

  @media (min-width: 761px) and (max-width: 1024px) {
    .home-header {
      padding: 16px 32px;
    }
    .home-hero {
      padding: 96px 32px 80px;
    }
  }
`;

export default function Home() {
  const { t } = useTranslation('home');
  const tc = useTranslation('common').t;
  const lp = useLocalePath();
  const { isAuthenticated } = useAuth();
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  useEffect(() => { track('landing_page_view'); }, []);

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(MCP_START_PROMPT);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2000);
    } catch {
      // Clipboard may be unavailable in non-secure contexts
    }
  };

  return (
    <main id="main" style={{
      background: '#F9F5EE', minHeight: '100vh',
    }}>
      <style>{CSS}</style>

      <SiteHeader />

      {/* Hero — pure typography, centered, no imagery */}
      <div className="home-hero">
        <p className="home-hero-tagline" style={{
          fontSize: 11,
          letterSpacing: '0.32em', color: '#7D6340',
          textTransform: 'uppercase', marginBottom: 48, fontWeight: 400,
        }}>
          {t('hero.tagline')}
        </p>
        <h1 style={{
          fontWeight: 300,
          fontSize: 'clamp(40px, 6vw, 84px)', lineHeight: 1.05,
          color: '#2C2018', margin: '0 auto 48px', maxWidth: 820,
        }}>
{t('hero.heading').split('\n').map((line, i) => i === 0 ? <span key={i}>{line}<br /></span> : <span key={i} style={{ color: '#7A5F3A' }}>{line}</span>)}
        </h1>
        <p style={{
          fontWeight: 300, fontSize: 15,
          color: '#6B5035', lineHeight: 1.8, maxWidth: 500,
          margin: '0 auto 40px',
        }}>
          {t('hero.description')}
        </p>

        {/* Copyable MCP prompt box + Browse Programs */}
        <div
          data-testid="home-mcp-prompt"
          style={{
            maxWidth: 640,
            margin: '0 auto 24px',
            background: '#FDFAF5',
            border: '1px solid #DDD0BA',
            borderRadius: 14,
            padding: '16px 18px',
            textAlign: 'left',
          }}
        >
          <p style={{ fontSize: 12, color: '#7D6340', margin: '0 0 8px', fontWeight: 500 }}>
            {t('hero.mcpPromptInstruction', {
              defaultValue: 'Paste this into any AI chat (Claude, ChatGPT, Cursor, Antigravity) to generate a workout:',
            })}
          </p>
          <div style={{ display: 'flex', gap: 10, alignItems: 'stretch', flexWrap: 'wrap' }}>
            <input
              type="text"
              readOnly
              aria-label={t('hero.mcpPromptLabel', { defaultValue: 'AI agent prompt' })}
              value={MCP_START_PROMPT}
              onClick={e => e.currentTarget.select()}
              style={{
                flex: '1 1 260px',
                background: '#F3EDE3',
                border: '1px solid #DDD0BA',
                borderRadius: 8,
                padding: '10px 12px',
                fontSize: 12,
                color: '#2C2018',
              }}
            />
            <button
              type="button"
              onClick={handleCopyPrompt}
              style={{
                background: '#2C2018',
                color: '#F9F5EE',
                border: 'none',
                borderRadius: 8,
                padding: '10px 16px',
                fontSize: 13,
                fontWeight: 500,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              {copiedPrompt ? <Check style={{ width: 14, height: 14 }} /> : <Copy style={{ width: 14, height: 14 }} />}
              {copiedPrompt
                ? t('hero.copied', { defaultValue: 'Copied' })
                : t('hero.copyPrompt', { defaultValue: 'Copy Prompt' })}
            </button>
          </div>
          <div style={{ marginTop: 8, fontSize: 12 }}>
            <a href={lp('/mcp-guide')} style={{ color: '#7A5F3A', textDecoration: 'underline' }}>
              {t('hero.mcpGuideLink', { defaultValue: 'MCP setup guide for AI agents →' })}
            </a>
          </div>
        </div>

        <div className="home-cta-btns">
          {isAuthenticated && (
            <a
              href={lp('/train')}
              onClick={() => track('cta_coach_click', { location: 'hero' })}
              style={{
                background: '#2C2018', color: '#F9F5EE', borderRadius: 12,
                padding: '14px 32px',
                fontSize: 14, fontWeight: 500, letterSpacing: '0.04em',
                textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8,
                boxShadow: '0 4px 24px rgba(44,32,24,0.22)',
              }}
            >
              <Sparkles style={{ width: 14, height: 14 }} />
              {t('hero.ctaCoach')}
            </a>
          )}
          <a
            href={lp("/programs")}
            className="home-browse-btn"
            onClick={() => track('cta_programs_click', { location: 'hero' })}
            style={{
              background: 'transparent', color: '#7A5F3A',
              border: '1.5px solid #C4A882', borderRadius: 12, padding: '14px 28px',
              fontSize: 14,
              textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8,
            }}
          >
            <LayoutGrid style={{ width: 14, height: 14 }} />
            {t('hero.ctaPrograms')}
          </a>
        </div>

      </div>

      {/* Below-fold sections — static imports, no Suspense.
          Linear narrative: WhatItIs -> Sample -> How Free works -> What Pro adds -> Who -> Pricing -> FAQ -> Trust */}
      <>
        {/* 1. What it is — frames the whole product before pricing tiers */}
        <div><WhatItIsSection /></div>

        {/* 2. Sample workout — try-now proof, no commitment */}
        <div><SampleWorkoutSection /></div>

        {/* 3. How Free works — ChatGPT-centric flow */}
        <div className="home-how-section" style={{ padding: '96px 64px', background: '#F3EDE3', borderTop: '1px solid #DDD0BA', }}>
          <div style={{ textAlign: 'center', marginBottom: 72 }}>
            <p style={{ fontSize: 10, letterSpacing: '0.24em', color: '#7D6340', textTransform: 'uppercase', marginBottom: 18 }}>{t('howItWorks.label')}</p>
            <h2 style={{ fontSize: 'clamp(36px, 5vw, 56px)', fontWeight: 400, color: '#2C2018', lineHeight: 1.1, marginBottom: 20, whiteSpace: 'pre-line' }}>
              {t('howItWorks.heading')}
            </h2>
            <p style={{ fontWeight: 300, fontSize: 16, color: '#7A5F3A', lineHeight: 1.8, maxWidth: 460, margin: '0 auto' }}>
              {t('howItWorks.subheading')}
            </p>
          </div>
          <HowItWorksSection />
        </div>

        {/* 4. Who it's for */}
        <div><WhoItsForSection /></div>

        {/* 5. FAQ */}
        <div><FAQSection /></div>

        {/* 8. Trust signals — final reassurance before CTA */}
        <div><TrustSignals /></div>
      </>

      {/* Ready for more? — Programs + GPT dual CTA */}
      <div className="home-ready-cta" style={{ padding: '96px 64px', background: '#F9F5EE', borderTop: '1px solid #DDD0BA', }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <p style={{
            fontSize: 10, letterSpacing: '0.22em',
            color: '#7D6340', textTransform: 'uppercase', marginBottom: 18,
          }}>{t('cta.label')}</p>
          <h2 style={{
            fontSize: 'clamp(32px,4vw,48px)',
            fontWeight: 400, color: '#2C2018', marginBottom: 16,
          }}>
{t('cta.heading').split('\n').map((line, i) => i === 0 ? <span key={i}>{line}<br /></span> : <em key={i} style={{ color: '#7A5F3A' }}>{line}</em>)}
          </h2>
        </div>
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 24, maxWidth: 720, margin: '0 auto',
        }}>
          {/* Programs CTA */}
          <div style={{
            background: '#FDFAF5', border: '1px solid #E8DECE', borderRadius: 16,
            padding: '32px 28px', textAlign: 'center',
          }}>
            <LayoutGrid style={{ width: 28, height: 28, color: '#8B6F47', marginBottom: 12 }} />
            <h3 style={{
              fontSize: 22, fontWeight: 500,
              color: '#2C2018', marginBottom: 8,
            }}>{t('cta.structured')}</h3>
            <p style={{
              fontWeight: 300, fontSize: 14,
              color: '#7A5F3A', lineHeight: 1.7, marginBottom: 24,
            }}>{t('cta.structuredDesc')}</p>
            <a
              href={lp("/programs")}
              onClick={() => track('cta_programs_click', { location: 'bottom_cta' })}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '12px 28px', borderRadius: 10,
                background: '#2C2018', color: '#FDFAF5',
                fontSize: 14, fontWeight: 500,
                textDecoration: 'none', transition: 'all .15s',
              }}
            ><ArrowRight style={{ width: 14, height: 14 }} />{tc('actions.browsePrograms')}</a>
          </div>
          {/* GPT CTA */}
          <div style={{
            background: '#FDFAF5', border: '1px solid #E8DECE', borderRadius: 16,
            padding: '32px 28px', textAlign: 'center',
          }}>
            <Sparkles style={{ width: 28, height: 28, color: '#8B6F47', marginBottom: 12 }} />
            <h3 style={{
              fontSize: 22, fontWeight: 500,
              color: '#2C2018', marginBottom: 8,
            }}>{t('cta.custom')}</h3>
            <p style={{
              fontWeight: 300, fontSize: 14,
              color: '#7A5F3A', lineHeight: 1.7, marginBottom: 12,
            }}>{t('cta.customDesc')}</p>
            <div style={{
              display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 20,
              fontSize: 12, color: '#8B6F47', fontStyle: 'italic',
            }}>
              <p style={{ margin: 0 }}>"{t('cta.example1')}"</p>
              <p style={{ margin: 0 }}>"{t('cta.example2')}"</p>
              <p style={{ margin: 0 }}>"{t('cta.example3')}"</p>
            </div>
            {isAuthenticated ? (
              <a
                href={lp('/train')}
                onClick={() => track('cta_coach_click', { location: 'bottom_cta' })}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  padding: '12px 28px', borderRadius: 10,
                  background: '#2C2018', color: '#F9F5EE',
                  fontSize: 14, fontWeight: 500,
                  textDecoration: 'none', transition: 'all .15s',
                }}
              ><Sparkles style={{ width: 14, height: 14 }} />{t('hero.ctaCoach')}</a>
            ) : (
              <a
                href={lp('/mcp-guide')}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  padding: '12px 28px', borderRadius: 10,
                  background: 'transparent', color: '#2C2018',
                  border: '1.5px solid #2C2018',
                  fontSize: 14, fontWeight: 500,
                  textDecoration: 'none', transition: 'all .15s',
                }}
              ><ArrowRight style={{ width: 14, height: 14 }} />{t('hero.mcpCta', { defaultValue: 'Connect via MCP' })}</a>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </main>
  );
}
