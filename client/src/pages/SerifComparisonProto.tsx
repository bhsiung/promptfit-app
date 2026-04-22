/**
 * SerifComparisonProto — Same hero copy in 5 serif alternatives
 * Route: /proto/demo9
 *
 * Compares Cormorant Garamond (current baseline) vs 4 lighter options.
 * Goal: pick a replacement that reduces font bandwidth without losing
 * the Morning Linen editorial tone.
 *
 * Cormorant Garamond current: 106 KB woff2 (latin) + 92 KB italic woff.
 */

import { useEffect } from 'react';

const tagline = 'YOUR AI PERSONAL TRAINER';
const headingLine1 = 'A personal trainer';
const headingLine2 = 'that fits your life.';
const subtitle = 'Built for ChatGPT Plus users. Your coach in ChatGPT writes the plan; this app plays it back — timing, form cues, rest periods, all automatic.';
const ctaLabel = 'OPEN CHATGPT COACH';

function Hero({
  label, description, size, fontFamily, fontWeight, headingWeight, italicWeight,
}: {
  label: string;
  description: string;
  size: string;
  fontFamily: string;
  fontWeight: number;
  headingWeight: number;
  italicWeight?: number;
}) {
  return (
    <div>
      <div style={{
        padding: '24px 40px 12px', maxWidth: 1400, margin: '0 auto',
        borderBottom: '1px solid #DDD0BA',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 24, flexWrap: 'wrap' }}>
          <p style={{
            fontFamily: 'Outfit, sans-serif',
            fontSize: 11, letterSpacing: '0.3em', textTransform: 'uppercase',
            color: '#9A8060', margin: 0,
          }}>{label}</p>
          <p style={{
            fontFamily: 'Outfit, sans-serif', fontSize: 11,
            color: '#9A8060', margin: 0, fontVariantNumeric: 'tabular-nums',
          }}>{size}</p>
        </div>
        <p style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontSize: 13, fontStyle: 'italic', color: '#6B5035',
          margin: '4px 0 0',
        }}>{description}</p>
      </div>

      <div style={{
        textAlign: 'center',
        padding: '72px 40px 64px',
        maxWidth: 900, margin: '0 auto',
        background: '#F9F5EE',
      }}>
        <p style={{
          fontFamily: 'Outfit, sans-serif',
          fontSize: 11, letterSpacing: '0.32em', color: '#7D6340',
          textTransform: 'uppercase', marginBottom: 40, fontWeight: 400,
        }}>
          {tagline}
        </p>
        <h1 style={{
          fontFamily,
          fontWeight: headingWeight,
          fontSize: 'clamp(36px, 5.5vw, 76px)', lineHeight: 1.1,
          color: '#2C2018', margin: '0 auto 32px', maxWidth: 780,
          letterSpacing: 0,
        }}>
          {headingLine1}<br />
          <em style={{
            fontStyle: 'italic',
            fontWeight: italicWeight || headingWeight,
            color: '#7A5F3A',
          }}>
            {headingLine2}
          </em>
        </h1>
        <p style={{
          fontFamily: 'Outfit, sans-serif',
          fontWeight: 300, fontSize: 15, color: '#6B5035', lineHeight: 1.8,
          maxWidth: 500, margin: '0 auto 36px',
        }}>
          {subtitle}
        </p>
        <span style={{
          fontFamily: 'Outfit, sans-serif',
          background: '#2C2018', color: '#F9F5EE', borderRadius: 12,
          padding: '14px 32px', fontSize: 13, fontWeight: 500,
          letterSpacing: '0.08em',
          display: 'inline-block',
        }}>{ctaLabel}</span>
      </div>
    </div>
  );
}

export default function SerifComparisonProto() {
  // Load candidate serif fonts — proto-only, via useEffect so they don't
  // bloat global pages. Variable fonts used where available (one file, all weights).
  useEffect(() => {
    const urls = [
      'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..500;1,9..144,300..500&display=swap',
      'https://fonts.googleapis.com/css2?family=Source+Serif+4:ital,opsz,wght@0,8..60,300..500;1,8..60,300..500&display=swap',
      'https://fonts.googleapis.com/css2?family=Libre+Baskerville:ital,wght@0,400;1,400&display=swap',
      'https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,300..500;1,6..72,300..500&display=swap',
    ];
    const links = urls.map(href => {
      const l = document.createElement('link');
      l.rel = 'stylesheet';
      l.href = href;
      document.head.appendChild(l);
      return l;
    });
    return () => { links.forEach(l => l.parentNode?.removeChild(l)); };
  }, []);

  return (
    <div style={{ background: '#F3EDE3', minHeight: '100vh', paddingBottom: 80 }}>
      <div style={{
        padding: '40px 60px', maxWidth: 1100, margin: '0 auto',
        textAlign: 'center',
      }}>
        <h2 style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontSize: 32, fontWeight: 400, color: '#2C2018', margin: 0,
        }}>Serif 字型比較 — 5 candidates</h2>
        <p style={{
          fontFamily: 'Outfit, sans-serif', fontSize: 13, color: '#6B5035',
          marginTop: 8,
        }}>Replacing Cormorant Garamond. All variants use the same hero copy + layout.</p>
      </div>

      <Hero
        label="A · System serif stack(0 KB 下載)"
        description="Iowan Old Style (Apple) / Georgia (Win) / Noto Serif (Android). Zero download, covers all glyphs forever."
        size="0 KB"
        fontFamily="'Iowan Old Style', 'Palatino', 'Georgia', 'Times New Roman', serif"
        fontWeight={400}
        headingWeight={400}
      />

      <Hero
        label="B · Fraunces(variable,~40 KB)"
        description="Modern editorial serif. Variable font = one file, all weights + italic. My pick if you want web font."
        size="~40 KB"
        fontFamily="'Fraunces', serif"
        fontWeight={400}
        headingWeight={400}
      />

      <Hero
        label="C · Source Serif 4(variable,~30 KB)"
        description="Adobe's open-source serif. Professional, slightly wider glyphs than Cormorant."
        size="~30 KB"
        fontFamily="'Source Serif 4', serif"
        fontWeight={400}
        headingWeight={400}
      />

      <Hero
        label="D · Libre Baskerville(~20 KB)"
        description="Classic Baskerville feel. Static font, only regular + italic. Smallest payload."
        size="~20 KB"
        fontFamily="'Libre Baskerville', serif"
        fontWeight={400}
        headingWeight={400}
      />

      <Hero
        label="E · Newsreader(variable,~35 KB)"
        description="Google's modern reading serif. Warm, slightly less formal than Cormorant."
        size="~35 KB"
        fontFamily="'Newsreader', serif"
        fontWeight={400}
        headingWeight={400}
      />

      <Hero
        label="F · Cormorant Garamond(現在,~200 KB 含 italic)"
        description="Current production. High-contrast, display-oriented serif. Biggest payload."
        size="~200 KB"
        fontFamily="'Cormorant Garamond', serif"
        fontWeight={300}
        headingWeight={300}
        italicWeight={400}
      />
    </div>
  );
}
