/**
 * Landing — Public-facing home page for PromptFit
 * Design: Morning Linen — Warm cream · Cormorant serif · Editorial
 */

import Footer from '@/components/Footer';
import SiteLogo from '@/components/SiteLogo';

const GPT_URL = 'https://chatgpt.com/g/g-69a6a7084d3081919b2a1b8477087141-promptfit';

const STEPS = [
  { n: '01', t: 'Describe your workout', b: 'Tell GPT what you need — muscles, duration, equipment, intensity.' },
  { n: '02', t: 'GPT compiles & links', b: 'GPT calls the PromptFit API, builds a plan, returns a direct play link.' },
  { n: '03', t: 'Tap and go', b: 'Open on any device. Animated, timed, guided — starts immediately.' },
];

export default function Home() {
  return (
    <div style={{ background: '#F9F5EE', minHeight: '100vh' }}>
      {/* Header */}
      <header style={{
        position: 'sticky', top: 0, zIndex: 200,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '18px 48px',
        background: 'rgba(249,245,238,0.92)', backdropFilter: 'blur(18px)',
        borderBottom: '1px solid rgba(210,196,174,0.3)',
      }}>
        <SiteLogo />
        <nav style={{ display: 'flex', gap: 28, alignItems: 'center' }}>
          <a href="/library" style={{
            fontFamily: "'Outfit', sans-serif", fontWeight: 400, fontSize: 13,
            letterSpacing: '0.05em', color: '#B09878', textDecoration: 'none',
          }}>Library</a>
          <a
            href={GPT_URL}
            target="_blank" rel="noopener noreferrer"
            style={{
              background: '#2C2018', color: '#F9F5EE',
              borderRadius: 8, padding: '8px 20px',
              fontFamily: "'Outfit', sans-serif", fontSize: 12, fontWeight: 500,
              letterSpacing: '0.07em', textDecoration: 'none',
              display: 'inline-flex', alignItems: 'center',
            }}
          >
            Open in ChatGPT ↗
          </a>
        </nav>
      </header>

      {/* Hero */}
      <div style={{
        display: 'grid', gridTemplateColumns: '1fr 1fr',
        minHeight: 'calc(100vh - 65px)',
        overflow: 'hidden',
      }}>
        {/* Left — text */}
        <div style={{
          display: 'flex', flexDirection: 'column', justifyContent: 'center',
          padding: '80px 60px 80px 64px',
        }}>
          <p style={{
            fontFamily: "'Outfit', sans-serif", fontSize: 10,
            letterSpacing: '0.26em', color: '#B09878',
            textTransform: 'uppercase', marginBottom: 24,
          }}>
            Powered by GPT Actions
          </p>
          <h1 style={{
            fontFamily: "'Cormorant Garamond', serif", fontWeight: 400,
            fontSize: 'clamp(40px, 5vw, 72px)', lineHeight: 1.1,
            color: '#2C2018', marginBottom: 24,
          }}>
            Tell GPT<br />
            <em style={{ fontStyle: 'italic', color: '#8B6F47' }}>what you want.</em><br />
            Start instantly.
          </h1>
          <p style={{
            fontFamily: "'Outfit', sans-serif", fontWeight: 300, fontSize: 16,
            color: '#6B5035', lineHeight: 1.8, maxWidth: 380, marginBottom: 44,
          }}>
            PromptFit connects ChatGPT to a live workout renderer. No app, no account required. Describe your session and move.
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <a
              href={GPT_URL}
              target="_blank" rel="noopener noreferrer"
              style={{
                background: '#2C2018', color: '#F9F5EE', borderRadius: 12,
                padding: '14px 32px', fontFamily: "'Outfit', sans-serif",
                fontSize: 14, fontWeight: 500, letterSpacing: '0.04em',
                textDecoration: 'none', display: 'inline-flex', alignItems: 'center',
                boxShadow: '0 4px 24px rgba(44,32,24,0.22)',
              }}
            >
              Open in ChatGPT →
            </a>
            <a
              href="/library"
              style={{
                background: 'transparent', color: '#8B6F47',
                border: '1.5px solid #C4A882', borderRadius: 12, padding: '14px 28px',
                fontFamily: "'Outfit', sans-serif", fontSize: 14,
                textDecoration: 'none', display: 'inline-flex', alignItems: 'center',
              }}
            >
              Browse Library
            </a>
          </div>
        </div>

        {/* Right — hero photo */}
        <div style={{ position: 'relative', overflow: 'hidden' }}>
          <img
            src="/hero-linen.jpg"
            alt="Morning workout with matcha and dumbbells on linen"
            style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center' }}
          />
          {/* Left fade to cream */}
          <div style={{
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

      {/* How It Works */}
      <div style={{ padding: '96px 64px', background: '#F3EDE3', borderTop: '1px solid #DDD0BA' }}>
        <div style={{ maxWidth: 960, margin: '0 auto' }}>
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end',
            marginBottom: 64, flexWrap: 'wrap', gap: 24,
          }}>
            <h2 style={{
              fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(36px,5vw,52px)',
              fontWeight: 400, color: '#2C2018', lineHeight: 1.1,
            }}>
              How it<br /><em style={{ color: '#8B6F47' }}>works.</em>
            </h2>
            <p style={{
              fontFamily: "'Outfit', sans-serif", fontWeight: 300, fontSize: 15,
              color: '#8B6F47', maxWidth: 280, lineHeight: 1.7, textAlign: 'right',
            }}>
              Three steps, zero friction. You describe, GPT plans, PromptFit plays.
            </p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 24 }}>
            {STEPS.map(s => (
              <div key={s.n} style={{
                padding: '32px 28px', background: '#F9F5EE', borderRadius: 18,
                border: '1px solid #DDD0BA', position: 'relative', overflow: 'hidden',
              }}>
                {/* Ghost number */}
                <div style={{
                  fontFamily: "'Cormorant Garamond', serif", fontSize: 80, fontWeight: 300,
                  color: 'rgba(210,196,174,0.4)', position: 'absolute', top: -10, right: 16,
                  lineHeight: 1, pointerEvents: 'none', userSelect: 'none',
                }}>{s.n}</div>
                <div style={{
                  fontFamily: "'Outfit', sans-serif", fontSize: 10, letterSpacing: '0.2em',
                  color: '#B09878', textTransform: 'uppercase', marginBottom: 16, fontWeight: 500,
                }}>{s.n}</div>
                <h3 style={{
                  fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 500,
                  color: '#2C2018', marginBottom: 10, lineHeight: 1.3,
                }}>{s.t}</h3>
                <p style={{
                  fontFamily: "'Outfit', sans-serif", fontWeight: 300, fontSize: 14,
                  color: '#8B6F47', lineHeight: 1.8,
                }}>{s.b}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Library CTA */}
      <div style={{ padding: '96px 64px', background: '#F9F5EE', textAlign: 'center' }}>
        <p style={{
          fontFamily: "'Outfit', sans-serif", fontSize: 10, letterSpacing: '0.22em',
          color: '#C4A882', textTransform: 'uppercase', marginBottom: 18,
        }}>100 exercises, all animated</p>
        <h2 style={{
          fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(32px,4vw,48px)',
          fontWeight: 400, color: '#2C2018', marginBottom: 16,
        }}>
          Every move, <em style={{ color: '#7A9070' }}>visualised.</em>
        </h2>
        <p style={{
          fontFamily: "'Outfit', sans-serif", fontWeight: 300, fontSize: 16,
          color: '#8B6F47', marginBottom: 40, lineHeight: 1.7, maxWidth: 480, margin: '0 auto 40px',
        }}>
          Browse by muscle group. See the animation. Copy the exercise ID for your GPT prompts.
        </p>
        <a
          href="/library"
          style={{
            background: 'transparent', color: '#2C2018',
            border: '1.5px solid #2C2018', borderRadius: 12, padding: '13px 36px',
            fontFamily: "'Outfit', sans-serif", fontSize: 14, textDecoration: 'none',
            display: 'inline-flex', alignItems: 'center', letterSpacing: '0.02em',
          }}
        >
          View Exercise Library →
        </a>
      </div>

      <Footer />
    </div>
  );
}
