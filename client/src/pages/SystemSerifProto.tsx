/**
 * SystemSerifProto — System serif font options, no italic
 * Route: /proto/demo10
 *
 * Source Serif 4 kept as reference (the one user liked in demo9).
 * Rest are zero-download system serif candidates.
 * Second line no longer italic — color accent only.
 */

import { useEffect } from 'react';

const tagline = 'YOUR AI PERSONAL TRAINER';
const headingLine1 = 'A personal trainer';
const headingLine2 = 'that fits your life.';
const subtitle = 'Built for ChatGPT Plus users. Your coach in ChatGPT writes the plan; this app plays it back — timing, form cues, rest periods, all automatic.';
const ctaLabel = 'OPEN CHATGPT COACH';

function Hero({
  label, description, size, fontFamily, fontWeight, headingWeight,
}: {
  label: string;
  description: string;
  size: string;
  fontFamily: string;
  fontWeight: number;
  headingWeight: number;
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
          <span style={{ color: '#7A5F3A', fontWeight: headingWeight }}>
            {headingLine2}
          </span>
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

export default function SystemSerifProto() {
  // Load Source Serif 4 as the reference point — proto only
  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Source+Serif+4:opsz,wght@8..60,300..500&display=swap';
    document.head.appendChild(link);
    return () => { link.parentNode?.removeChild(link); };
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
        }}>System Serif 比較(no italic,只用顏色區分第二行)</h2>
        <p style={{
          fontFamily: 'Outfit, sans-serif', fontSize: 13, color: '#6B5035',
          marginTop: 8,
        }}>Source Serif 4 在最上面當基準。下面 6 個全部零下載。</p>
      </div>

      <Hero
        label="⭐ Reference · Source Serif 4(~30 KB web font)"
        description="Your pick from demo9. Keep as benchmark to compare system options against."
        size="~30 KB"
        fontFamily="'Source Serif 4', serif"
        fontWeight={400}
        headingWeight={400}
      />

      <Hero
        label="A · ui-serif generic(modern browser fallback)"
        description="CSS4 keyword. Apple → New York (modernist). Windows → Cambria. Linux → whatever the DE provides."
        size="0 KB"
        fontFamily="ui-serif, 'New York', 'Cambria', Georgia, serif"
        fontWeight={400}
        headingWeight={400}
      />

      <Hero
        label="B · New York(Apple 專屬現代 serif)"
        description="Apple's modernist counterpart to SF Pro. iOS 13+, macOS Catalina+. Falls to Georgia elsewhere."
        size="0 KB"
        fontFamily="'New York', Georgia, serif"
        fontWeight={400}
        headingWeight={400}
      />

      <Hero
        label="C · Iowan Old Style(Apple book serif)"
        description="Warm, humanist, Apple native. Closest to Cormorant's literary feel. Palatino/Georgia on other platforms."
        size="0 KB"
        fontFamily="'Iowan Old Style', 'Palatino', Georgia, serif"
        fontWeight={400}
        headingWeight={400}
      />

      <Hero
        label="D · Palatino(classic humanist)"
        description="Hermann Zapf's humanist serif — warm, timeless. Palatino Linotype on Windows, Book Antiqua fallback."
        size="0 KB"
        fontFamily="Palatino, 'Palatino Linotype', 'Book Antiqua', Georgia, serif"
        fontWeight={400}
        headingWeight={400}
      />

      <Hero
        label="E · Charter(utilitarian modern)"
        description="Matthew Carter's newspaper serif, ships on Apple. Slightly more contemporary than Iowan. Cleaner for mobile."
        size="0 KB"
        fontFamily="Charter, 'Bitstream Charter', 'Sitka Text', Cambria, Georgia, serif"
        fontWeight={400}
        headingWeight={400}
      />

      <Hero
        label="F · Didot(high-contrast editorial)"
        description="Fashion magazine serif — dramatic thick/thin contrast. Apple only. Bold move, not 'warm' Morning Linen."
        size="0 KB"
        fontFamily="Didot, 'Bodoni 72', 'Linotype Didot', Georgia, serif"
        fontWeight={400}
        headingWeight={400}
      />

      <Hero
        label="G · Baskerville(Apple classic)"
        description="Classic English serif — Baskerville on Apple, Georgia everywhere else. Refined, traditional."
        size="0 KB"
        fontFamily="Baskerville, 'Baskerville Old Face', 'Hoefler Text', Georgia, serif"
        fontWeight={400}
        headingWeight={400}
      />
    </div>
  );
}
