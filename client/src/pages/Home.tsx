/**
 * Landing — Public-facing home page for PromptFit
 * Design: Morning Linen — Warm cream · Cormorant serif · Editorial
 */

import { useEffect, lazy, Suspense } from 'react';
import { LayoutGrid, Sparkles, ExternalLink, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Footer from '@/components/Footer';
import SiteHeader from '@/components/SiteHeader';
import { useLocalePath } from '@/contexts/LangContext';
import { useAuth } from '@/contexts/AuthContext';
import { track } from '@/lib/analytics';
import { EXERCISES } from '@/lib/exercises';

// Below-fold sections — lazy loaded to reduce initial JS parse time
const WhatItIsSection = lazy(() => import('@/components/home/WhatItIsSection'));
const HowItWorksSection = lazy(() => import('@/components/HowItWorksSection'));
const ProSection = lazy(() => import('@/components/home/ProSection'));
const SampleWorkoutSection = lazy(() => import('@/components/home/SampleWorkoutSection'));
const WhoItsForSection = lazy(() => import('@/components/home/WhoItsForSection'));
const TrustSignals = lazy(() => import('@/components/home/TrustSignals'));
const PricingSection = lazy(() => import('@/components/home/PricingSection'));
const FAQSection = lazy(() => import('@/components/home/FAQSection'));

const GPT_URL = 'https://chatgpt.com/g/g-69a6a7084d3081919b2a1b8477087141-promptfit';

const CSS = `
  .home-header {
    position: sticky; top: 0; z-index: 200;
    display: flex; justify-content: space-between; align-items: center;
    padding: 18px 48px;
    background: rgba(249,245,238,0.92); backdrop-filter: blur(18px);
    border-bottom: 1px solid rgba(210,196,174,0.3);
  }
  .home-hero {
    display: grid;
    grid-template-columns: 1fr 1fr;
    grid-template-rows: 1fr auto;
    min-height: calc(100vh - 65px);
    overflow: hidden;
  }
  .home-hero-text {
    display: flex; flex-direction: column; justify-content: center;
    padding: 80px 60px 20px 64px;
  }
  .home-hero-img {
    position: relative; overflow: hidden;
    grid-row: 1 / 3; grid-column: 2;
  }
  .home-cta-btns {
    padding: 0 60px 80px 64px;
    align-self: start;
  }
  .home-hero-img img {
    width: 100%; height: 100%; object-fit: cover; object-position: center;
  }
.home-cta-btns {
    display: flex; gap: 12px; flex-wrap: wrap;
  }

  @media (max-width: 760px) {
    .home-header {
      padding: 14px 24px;
    }
    .home-header-nav-text {
      display: none;
    }
    .home-hero {
      grid-template-columns: 1fr;
      min-height: unset;
    }
    .home-hero-text {
      padding: 48px 24px 32px;
      position: relative;
    }
    .home-hero-text > * {
      position: relative;
      z-index: 1;
    }
    .home-hero-img {
      display: none;
    }
    .home-hero-fade-left {
      display: none;
    }

    /* ── Variant A: prompt watermark + warm radial glow ── */
    .home-hero.variant-a .home-hero-text::before {
      content: '>_';
      position: absolute;
      right: -20px; top: 50%; transform: translateY(-55%);
      font-family: 'Outfit', monospace;
      font-size: 220px; font-weight: 700; line-height: 1;
      color: rgba(196, 168, 130, 0.08);
      pointer-events: none; user-select: none;
    }
    .home-hero.variant-a .home-hero-text::after {
      content: '';
      position: absolute;
      top: 30%; right: -30%; width: 320px; height: 320px;
      background: radial-gradient(circle, rgba(210,160,100,0.12) 0%, transparent 70%);
      border-radius: 50%;
      pointer-events: none;
      animation: glowPulse 6s ease-in-out infinite;
    }
    @keyframes glowPulse {
      0%, 100% { opacity: 0.6; transform: scale(1); }
      50% { opacity: 1; transform: scale(1.1); }
    }

    /* ── Variant B: geometric circles + accent line ── */
    .home-hero.variant-b .home-hero-text::before {
      content: '';
      position: absolute;
      top: 20px; right: 20px;
      width: 140px; height: 140px;
      border: 2px solid rgba(196,168,130,0.15);
      border-radius: 50%;
      pointer-events: none;
    }
    .home-hero.variant-b .home-hero-text::after {
      content: '';
      position: absolute;
      bottom: 0; right: 60px;
      width: 80px; height: 80px;
      background: rgba(210,160,100,0.08);
      border-radius: 50%;
      pointer-events: none;
    }
    .home-hero.variant-b h1 {
      border-left: 3px solid #C4A882;
      padding-left: 20px;
    }
    .home-cta-btns {
      order: 3;
      padding: 24px 24px 48px;
    }
    .home-how-section {
      padding: 64px 24px !important;
    }
    .home-library-cta {
      padding: 64px 24px !important;
    }
    .home-cta-btns {
      flex-direction: column;
    }
    .home-cta-btns a {
      text-align: center; justify-content: center;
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
    .home-hero-text {
      padding: 60px 40px 60px 48px;
    }
  }
`;

export default function Home() {
  const { t } = useTranslation('home');
  const tc = useTranslation('common').t;
  const lp = useLocalePath();
  const { isAuthenticated } = useAuth();
  useEffect(() => { track('landing_page_view'); }, []);

  // ?v=a or ?v=b to preview mobile hero variants
  const variant = typeof window !== 'undefined'
    ? new URLSearchParams(window.location.search).get('v') || 'a'
    : 'a';

  return (
    <main id="main" style={{
      background: '#F9F5EE', minHeight: '100vh',
    }}>
      <style>{CSS}</style>

      <SiteHeader />

      {/* Hero */}
      <div className={`home-hero variant-${variant}`}>
        {/* Left — text */}
        <div className="home-hero-text">
          <p style={{
            fontSize: 10,
            letterSpacing: '0.26em', color: '#7D6340',
            textTransform: 'uppercase', marginBottom: 24,
          }}>
            {t('hero.tagline')}
          </p>
          <h1 style={{
            fontWeight: 400,
            fontSize: 'clamp(36px, 5vw, 72px)', lineHeight: 1.1,
            color: '#2C2018', marginBottom: 24,
          }}>
{t('hero.heading').split('\n').map((line, i) => i === 0 ? <span key={i}>{line}<br /></span> : <em key={i} style={{ fontStyle: 'italic', color: '#7A5F3A' }}>{line}</em>)}
          </h1>
          <p style={{
            fontWeight: 300, fontSize: 16,
            color: '#6B5035', lineHeight: 1.8, maxWidth: 420, marginBottom: 44,
          }}>
            {t('hero.description')}
          </p>
        </div>

        {/* CTA buttons — below hero on mobile, inside text col on desktop */}
        <div className="home-cta-btns">
          {isAuthenticated ? (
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
          ) : (
            <a
              href={GPT_URL}
              target="_blank" rel="noopener noreferrer"
              onClick={() => track('cta_open_chatgpt_click', { location: 'hero' })}
              style={{
                background: '#2C2018', color: '#F9F5EE', borderRadius: 12,
                padding: '14px 32px',
                fontSize: 14, fontWeight: 500, letterSpacing: '0.04em',
                textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8,
                boxShadow: '0 4px 24px rgba(44,32,24,0.22)',
              }}
            >
              <ExternalLink style={{ width: 14, height: 14 }} />
              {t('hero.ctaTalk')}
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

        {/* Right — hero photo */}
        <div className="home-hero-img">
          <picture>
            {/* Desktop only — mobile hides hero via CSS, media attr prevents download */}
            <source
              media="(min-width: 761px)"
              type="image/webp"
              srcSet="/hero-opt19-1024w.webp 1024w, /hero-opt19.webp 2048w"
              sizes="50vw"
            />
            <source
              media="(min-width: 761px)"
              srcSet="/hero-opt19-1024w.jpg 1024w, /hero-opt19.jpg 2048w"
              sizes="50vw"
            />
            {/* Mobile: 1x1 transparent placeholder — no download */}
            <img
              src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
              alt="Morning workout with matcha and dumbbells on linen"
              width={2048}
              height={2048}
              style={{ objectPosition: 'center 33%' }}
            />
          </picture>
          {/* Left fade to cream (desktop only) */}
          <div className="home-hero-fade-left" style={{
            position: 'absolute', left: 0, top: 0, bottom: 0, width: 100,
            background: 'linear-gradient(to right, #F9F5EE, transparent)',
            pointerEvents: 'none',
          }} />
          {/* Bottom fade */}
          <div style={{
            position: 'absolute', bottom: 0, left: 0, right: 0, height: 80,
            background: 'linear-gradient(to top, rgba(249,245,238,0.4), transparent)',
            pointerEvents: 'none',
          }} />
        </div>
      </div>

      {/* Below-fold sections — lazy loaded for faster FCP/LCP */}
      {/* Linear narrative: WhatItIs -> Sample (proof) -> How Free works -> What Pro adds -> Who -> Pricing -> FAQ -> Trust */}
      <Suspense fallback={null}>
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

        {/* 4. What Pro adds — embedded coach + value pillars */}
        <div><ProSection /></div>

        {/* 5. Who it's for */}
        <div><WhoItsForSection /></div>

        {/* 6. Pricing comparison */}
        <div><PricingSection /></div>

        {/* 7. FAQ */}
        <div><FAQSection /></div>

        {/* 8. Trust signals — final reassurance before CTA */}
        <div><TrustSignals /></div>
      </Suspense>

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
                href={GPT_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track('cta_open_chatgpt_click', { location: 'bottom_cta' })}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  padding: '12px 28px', borderRadius: 10,
                  background: 'transparent', color: '#2C2018',
                  border: '1.5px solid #2C2018',
                  fontSize: 14, fontWeight: 500,
                  textDecoration: 'none', transition: 'all .15s',
                }}
              ><ExternalLink style={{ width: 14, height: 14 }} />{tc('nav.openInChatGPT')}</a>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </main>
  );
}
