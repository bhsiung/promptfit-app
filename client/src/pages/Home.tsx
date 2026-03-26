/**
 * Landing — Public-facing home page for PromptFit
 * Design: Morning Linen — Warm cream · Cormorant serif · Editorial
 */

import { useEffect, lazy, Suspense } from 'react';
import Footer from '@/components/Footer';
import SiteLogo from '@/components/SiteLogo';
import { track } from '@/lib/analytics';
import { EXERCISES } from '@/lib/exercises';

// Below-fold sections — lazy loaded to reduce initial JS parse time
const HowItWorksSection = lazy(() => import('@/components/HowItWorksSection'));
const ValuePillars = lazy(() => import('@/components/home/ValuePillars'));
const SampleWorkoutSection = lazy(() => import('@/components/home/SampleWorkoutSection'));
const WhoItsForSection = lazy(() => import('@/components/home/WhoItsForSection'));
const TrustSignals = lazy(() => import('@/components/home/TrustSignals'));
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
      order: 2;
      max-height: 360px;
      grid-row: auto; grid-column: auto;
    }
    .home-hero-img img {
      border-radius: 0;
    }
    .home-hero-fade-left {
      display: none;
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
  useEffect(() => { track('landing_page_view'); }, []);

  return (
    <main id="main" style={{
      background: '#F9F5EE', minHeight: '100vh',
      scrollSnapType: 'y proximity', overflowY: 'auto', height: '100vh',
      scrollPaddingTop: 65,
    }}>
      <style>{CSS}</style>

      {/* Header */}
      <header className="home-header">
        <SiteLogo />
        <nav style={{ display: 'flex', gap: 28, alignItems: 'center' }}>
          <a href="/library" className="home-header-nav-text" style={{
            fontFamily: "'Outfit', sans-serif", fontWeight: 400, fontSize: 13,
            letterSpacing: '0.05em', color: '#7D6340', textDecoration: 'none',
          }}>Library</a>
          <a
            href={GPT_URL}
            target="_blank" rel="noopener noreferrer"
            onClick={() => track('cta_open_chatgpt_click', { location: 'header' })}
            style={{
              background: '#2C2018', color: '#F9F5EE',
              borderRadius: 8, padding: '8px 20px',
              fontFamily: "'Outfit', sans-serif", fontSize: 12, fontWeight: 500,
              letterSpacing: '0.07em', textDecoration: 'none',
              display: 'inline-flex', alignItems: 'center',
              whiteSpace: 'nowrap',
            }}
          >
            Open in ChatGPT ↗
          </a>
        </nav>
      </header>

      {/* Hero */}
      <div className="home-hero" style={{ scrollSnapAlign: 'start' }}>
        {/* Left — text */}
        <div className="home-hero-text">
          <p style={{
            fontFamily: "'Outfit', sans-serif", fontSize: 10,
            letterSpacing: '0.26em', color: '#7D6340',
            textTransform: 'uppercase', marginBottom: 24,
          }}>
            Your next workout, in seconds
          </p>
          <h1 style={{
            fontFamily: "'Cormorant Garamond', serif", fontWeight: 400,
            fontSize: 'clamp(36px, 5vw, 72px)', lineHeight: 1.1,
            color: '#2C2018', marginBottom: 24,
          }}>
            Say what you need.<br />
            <em style={{ fontStyle: 'italic', color: '#7A5F3A' }}>Move in seconds.</em>
          </h1>
          <p style={{
            fontFamily: "'Outfit', sans-serif", fontWeight: 300, fontSize: 16,
            color: '#6B5035', lineHeight: 1.8, maxWidth: 420, marginBottom: 44,
          }}>
            Describe any workout to ChatGPT — muscles, time, equipment, intensity. PromptFit builds it live with animated demos, timers, and voice cues. No app. No account. Just go.
          </p>
        </div>

        {/* CTA buttons — below hero on mobile, inside text col on desktop */}
        <div className="home-cta-btns">
          <a
            href={GPT_URL}
            target="_blank" rel="noopener noreferrer"
            onClick={() => track('cta_open_chatgpt_click', { location: 'hero' })}
            style={{
              background: '#2C2018', color: '#F9F5EE', borderRadius: 12,
              padding: '14px 32px', fontFamily: "'Outfit', sans-serif",
              fontSize: 14, fontWeight: 500, letterSpacing: '0.04em',
              textDecoration: 'none', display: 'inline-flex', alignItems: 'center',
              boxShadow: '0 4px 24px rgba(44,32,24,0.22)',
            }}
          >
            Start a Workout in ChatGPT →
          </a>
          <a
            href="/library"
            className="home-browse-btn"
            onClick={() => track('cta_library_click', { location: 'hero' })}
            style={{
              background: 'transparent', color: '#7A5F3A',
              border: '1.5px solid #C4A882', borderRadius: 12, padding: '14px 28px',
              fontFamily: "'Outfit', sans-serif", fontSize: 14,
              textDecoration: 'none', display: 'inline-flex', alignItems: 'center',
            }}
          >
            Browse {EXERCISES.length} Exercises
          </a>
        </div>

        {/* Right — hero photo */}
        <div className="home-hero-img">
          <picture>
            <source type="image/webp" srcSet="/hero-opt19.webp" />
            <img
              src="/hero-opt19.jpg"
              alt="Morning workout with matcha and dumbbells on linen"
              width={2048}
              height={2048}
              style={{ objectPosition: 'center 33%' }}
              fetchPriority="high"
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
      <Suspense fallback={null}>
        {/* Sample Workout — first thing after hero for zero-friction start */}
        <div style={{ scrollSnapAlign: 'start' }}><SampleWorkoutSection /></div>

        <div style={{ scrollSnapAlign: 'start' }}><ValuePillars /></div>

        {/* How It Works */}
        <div className="home-how-section" style={{ padding: '96px 64px', background: '#F3EDE3', borderTop: '1px solid #DDD0BA', scrollSnapAlign: 'start' }}>
          <div style={{ textAlign: 'center', marginBottom: 72 }}>
            <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 10, letterSpacing: '0.24em', color: '#7D6340', textTransform: 'uppercase', marginBottom: 18 }}>How it works</p>
            <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(36px, 5vw, 56px)', fontWeight: 400, color: '#2C2018', lineHeight: 1.1, marginBottom: 20 }}>
              Four steps,<br /><em style={{ color: '#7A5F3A' }}>zero friction.</em>
            </h2>
            <p style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 300, fontSize: 16, color: '#7A5F3A', lineHeight: 1.8, maxWidth: 460, margin: '0 auto' }}>
              You describe. GPT plans. PromptFit plays. No app, no account, no setup.
            </p>
          </div>
          <HowItWorksSection />
        </div>

        {/* Who It's For */}
        <div style={{ scrollSnapAlign: 'start' }}><WhoItsForSection /></div>

        {/* Trust Signals */}
        <div style={{ scrollSnapAlign: 'start' }}><TrustSignals /></div>

        {/* FAQ */}
        <div style={{ scrollSnapAlign: 'start' }}><FAQSection /></div>
      </Suspense>

      {/* Ready for more? — Programs + GPT dual CTA */}
      <div className="home-ready-cta" style={{ padding: '96px 64px', background: '#F9F5EE', borderTop: '1px solid #DDD0BA', scrollSnapAlign: 'start' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <p style={{
            fontFamily: "'Outfit', sans-serif", fontSize: 10, letterSpacing: '0.22em',
            color: '#7D6340', textTransform: 'uppercase', marginBottom: 18,
          }}>Ready for more?</p>
          <h2 style={{
            fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(32px,4vw,48px)',
            fontWeight: 400, color: '#2C2018', marginBottom: 16,
          }}>
            Start with a program.<br /><em style={{ color: '#7A5F3A' }}>Or build your own.</em>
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
            <p style={{ fontSize: 28, marginBottom: 12 }}>📋</p>
            <h3 style={{
              fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 500,
              color: '#2C2018', marginBottom: 8,
            }}>Structured Workouts</h3>
            <p style={{
              fontFamily: "'Outfit', sans-serif", fontWeight: 300, fontSize: 14,
              color: '#7A5F3A', lineHeight: 1.7, marginBottom: 24,
            }}>Ready-to-go programs by goal — quick bodyweight, core, cardio, and more.</p>
            <a
              href="/programs"
              onClick={() => track('cta_programs_click', { location: 'bottom_cta' })}
              style={{
                display: 'inline-block', padding: '12px 28px', borderRadius: 10,
                background: '#2C2018', color: '#FDFAF5',
                fontFamily: "'Outfit', sans-serif", fontSize: 14, fontWeight: 500,
                textDecoration: 'none', transition: 'all .15s',
              }}
            >Browse Programs →</a>
          </div>
          {/* GPT CTA */}
          <div style={{
            background: '#FDFAF5', border: '1px solid #E8DECE', borderRadius: 16,
            padding: '32px 28px', textAlign: 'center',
          }}>
            <p style={{ fontSize: 28, marginBottom: 12 }}>✨</p>
            <h3 style={{
              fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 500,
              color: '#2C2018', marginBottom: 8,
            }}>Custom Workouts</h3>
            <p style={{
              fontFamily: "'Outfit', sans-serif", fontWeight: 300, fontSize: 14,
              color: '#7A5F3A', lineHeight: 1.7, marginBottom: 12,
            }}>Tell ChatGPT what you need and get a workout built just for you.</p>
            <div style={{
              display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 20,
              fontFamily: "'Outfit', sans-serif", fontSize: 12, color: '#8B6F47', fontStyle: 'italic',
            }}>
              <p style={{ margin: 0 }}>"10 min, dumbbells only"</p>
              <p style={{ margin: 0 }}>"Train back, bad knee"</p>
              <p style={{ margin: 0 }}>"Fat burn, no jumping"</p>
            </div>
            <a
              href={GPT_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('cta_open_chatgpt_click', { location: 'bottom_cta' })}
              style={{
                display: 'inline-block', padding: '12px 28px', borderRadius: 10,
                background: 'transparent', color: '#2C2018',
                border: '1.5px solid #2C2018',
                fontFamily: "'Outfit', sans-serif", fontSize: 14, fontWeight: 500,
                textDecoration: 'none', transition: 'all .15s',
              }}
            >Build in ChatGPT →</a>
          </div>
        </div>
      </div>

      <Footer />
    </main>
  );
}
