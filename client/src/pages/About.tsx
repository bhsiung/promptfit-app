/**
 * About — About PromptFit page
 * Design: Morning Linen
 */

import { Zap, Link2, Dumbbell, Code2 } from 'lucide-react';
import Footer from '@/components/Footer';
import SiteLogo from '@/components/SiteLogo';

export default function About() {
  return (
    <div style={{ background: '#F9F5EE', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <header style={{
        background: 'rgba(249,245,238,0.94)', backdropFilter: 'blur(14px)',
        borderBottom: '1px solid #DDD0BA',
        position: 'sticky', top: 0, zIndex: 100,
        padding: '14px 48px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <SiteLogo />
        <a href="/" style={{
          fontFamily: "'Outfit', sans-serif", fontSize: 13, color: '#7A5F3A',
          textDecoration: 'none', fontWeight: 500,
        }}>← Back</a>
      </header>

      <main id="main" style={{ flex: 1, maxWidth: 720, margin: '0 auto', width: '100%', padding: '48px 32px 64px' }}>
        {/* Hero */}
        <div style={{ marginBottom: 40 }}>
          <h1 style={{
            fontFamily: "'Cormorant Garamond', serif", fontSize: 42, fontWeight: 400,
            color: '#2C2018', lineHeight: 1.1, marginBottom: 14,
          }}>About PromptFit</h1>
          <p style={{
            fontFamily: "'Outfit', sans-serif", fontSize: 16, color: '#7A5F3A',
            lineHeight: 1.7,
          }}>
            PromptFit is an AI-powered workout compiler that bridges ChatGPT and a live workout renderer. Describe your session in natural language — GPT compiles a structured plan and links you directly to it.
          </p>
        </div>

        {/* What it is */}
        <div style={{
          background: '#FDFAF5', border: '1px solid #EDE4D4', borderRadius: 16,
          padding: '28px 32px', marginBottom: 16,
        }}>
          <h2 style={{
            fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 500,
            color: '#2C2018', marginBottom: 14,
          }}>What is PromptFit?</h2>
          <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 14, color: '#2C2018', lineHeight: 1.75, marginBottom: 12 }}>
            PromptFit is a GPT Action integration — a custom ChatGPT tool that lets you describe a workout in plain English and immediately receive a playable, animated workout session. No app to download, no account to create.
          </p>
          <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 14, color: '#2C2018', lineHeight: 1.75 }}>
            Under the hood, GPT calls the PromptFit API with a structured workout plan. The API validates the plan, assigns it a stable content-addressed ID, and returns a direct play URL. Every exercise in the plan is rendered with a two-frame animation, a countdown timer, and audio cues.
          </p>
        </div>

        {/* How it works */}
        <div style={{
          background: '#FDFAF5', border: '1px solid #EDE4D4', borderRadius: 16,
          padding: '28px 32px', marginBottom: 16,
        }}>
          <h2 style={{
            fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 500,
            color: '#2C2018', marginBottom: 20,
          }}>How it works</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {[
              {
                icon: <Zap style={{ width: 18, height: 18, color: '#7A5F3A' }} />,
                title: 'You describe the workout',
                desc: 'Tell the PromptFit GPT what you want — target muscles, duration, available equipment, fitness level. GPT understands natural language and translates it into a structured plan.',
              },
              {
                icon: <Link2 style={{ width: 18, height: 18, color: '#567348' }} />,
                title: 'GPT calls the API',
                desc: 'GPT uses the PromptFit Action to POST the plan to our API. The API validates every exercise ID against a whitelist of 99 supported exercises, then returns a stable plan ID.',
              },
              {
                icon: <Dumbbell style={{ width: 18, height: 18, color: '#7A5F3A' }} />,
                title: 'You start your workout',
                desc: 'GPT returns a direct play link. Tap it on any device — phone, tablet, desktop. The workout renderer guides you through every exercise with animations, timers, and rest countdowns.',
              },
            ].map(({ icon, title, desc }) => (
              <div key={title} style={{ display: 'flex', gap: 16 }}>
                <div style={{
                  width: 36, height: 36, borderRadius: 10,
                  background: '#F3EDE3', border: '1px solid #DDD0BA',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>{icon}</div>
                <div>
                  <h3 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 14, fontWeight: 600, color: '#2C2018', marginBottom: 4 }}>{title}</h3>
                  <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 13, color: '#7A5F3A', lineHeight: 1.65 }}>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Exercise library */}
        <div style={{
          background: '#FDFAF5', border: '1px solid #EDE4D4', borderRadius: 16,
          padding: '28px 32px', marginBottom: 16,
        }}>
          <h2 style={{
            fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 500,
            color: '#2C2018', marginBottom: 14,
          }}>Exercise Library</h2>
          <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 14, color: '#2C2018', lineHeight: 1.75, marginBottom: 14 }}>
            PromptFit supports 99 exercises across five categories: Lower Body, Push, Pull, Core, and Conditioning. Every exercise has a unique ID, a two-frame animation, and is categorised by primary muscle group.
          </p>
          <a href="/library" style={{
            fontFamily: "'Outfit', sans-serif", fontSize: 13, color: '#7A5F3A',
            fontWeight: 500, textDecoration: 'none',
          }}>Browse the full exercise library →</a>
        </div>

        {/* For developers */}
        <div style={{
          background: '#FDFAF5', border: '1px solid #EDE4D4', borderRadius: 16,
          padding: '28px 32px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <Code2 style={{ width: 18, height: 18, color: '#7D6340' }} />
            <h2 style={{
              fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 500, color: '#2C2018',
            }}>For Developers</h2>
          </div>
          <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 14, color: '#2C2018', lineHeight: 1.75, marginBottom: 14 }}>
            The PromptFit API is open. You can POST a workout plan JSON to{' '}
            <code style={{
              fontFamily: 'monospace', fontSize: 12,
              background: '#F3EDE3', border: '1px solid #DDD0BA',
              borderRadius: 4, padding: '1px 6px', color: '#2C2018',
            }}>/api/get-plan-id</code>{' '}
            and receive a stable, shareable play URL. Plans are content-addressed (SHA-256 Base62) and cached for 30 days with sliding expiration.
          </p>
          <a href="/compile" style={{
            fontFamily: "'Outfit', sans-serif", fontSize: 13, color: '#7A5F3A',
            fontWeight: 500, textDecoration: 'none',
          }}>Open the JSON compiler →</a>
        </div>
      </main>

      <Footer />
    </div>
  );
}
