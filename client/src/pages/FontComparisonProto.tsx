/**
 * FontComparisonProto — Same zh-TW hero rendered in 4 font families
 * Route: /proto/demo8
 *
 * Compares: Kaiti (current LXGW) / Ming (Noto Serif) / Hei (Noto Sans) /
 * Ming with wider weight / Hei heavier weight — find the one that fits
 * Morning Linen's editorial tone best.
 */

import { useEffect } from 'react';

const tagline = '你的AI私人教練';
const headingLine1 = '不用花錢請教練，';
const headingLine2 = '但練得像有教練。';
const subtitle = '跟AI教練講你想練什麼、有多少時間、手邊有什麼 — 課表直接出來。練過什麼它都記得，狀態不好也會幫你調。播放器免費、教練Pro版、免裝App。';
const ctaLabel = '在ChatGPT與你的教練對話';

function Hero({
  label, description, fontFamily, fontWeight, headingWeight,
}: {
  label: string;
  description: string;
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
        <p style={{
          fontFamily: 'Outfit, sans-serif',
          fontSize: 11, letterSpacing: '0.3em', textTransform: 'uppercase',
          color: '#9A8060', margin: 0,
        }}>{label}</p>
        <p style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontSize: 13, fontStyle: 'italic', color: '#6B5035',
          margin: '4px 0 0',
        }}>{description}</p>
      </div>

      <div
        lang="zh-TW"
        style={{
          textAlign: 'center',
          padding: '80px 40px 72px',
          maxWidth: 900, margin: '0 auto',
          background: '#F9F5EE',
          fontFamily,
        }}
      >
        <p style={{
          fontFamily: 'Outfit, sans-serif',
          fontSize: 11, letterSpacing: '0.32em', color: '#7D6340',
          textTransform: 'uppercase', marginBottom: 40, fontWeight: 400,
        }}>
          {/* tagline stays Latin-tracked — it's uppercase English in EN, we mimic here */}
          YOUR AI PERSONAL TRAINER
        </p>
        <p style={{
          fontFamily,
          fontSize: 14, letterSpacing: 0, color: '#7D6340',
          marginBottom: 36, fontWeight,
        }}>
          {tagline}
        </p>
        <h1 style={{
          fontFamily,
          fontWeight: headingWeight,
          fontSize: 'clamp(32px, 5vw, 64px)', lineHeight: 1.25,
          color: '#2C2018', margin: '0 auto 32px', maxWidth: 700,
          letterSpacing: 0,
        }}>
          {headingLine1}<br />
          <span style={{ color: '#7A5F3A' }}>{headingLine2}</span>
        </h1>
        <p style={{
          fontFamily,
          fontWeight,
          fontSize: 15, color: '#6B5035', lineHeight: 1.95,
          maxWidth: 540, margin: '0 auto 36px', letterSpacing: 0,
        }}>
          {subtitle}
        </p>
        <span style={{
          fontFamily,
          fontWeight,
          background: '#2C2018', color: '#F9F5EE', borderRadius: 12,
          padding: '14px 32px', fontSize: 14,
          display: 'inline-block',
        }}>{ctaLabel}</span>
      </div>
    </div>
  );
}

export default function FontComparisonProto() {
  // Load Noto Serif TC (明體) + LXGW WenKai — not in global CSS (global uses
  // Noto Sans TC/SC after 2026-04-20). Proto-only loads so demo8 still works.
  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@300;400;500;700&family=LXGW+WenKai+Mono+TC:wght@400;700&display=swap';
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
        }}>中文字型比較 — 4 variants</h2>
        <p style={{
          fontFamily: 'Outfit, sans-serif', fontSize: 13, color: '#6B5035',
          marginTop: 8,
        }}>Same copy, different fonts. Pick the one that fits Morning Linen.</p>
      </div>

      <Hero
        label="A · 楷體(目前)"
        description="LXGW WenKai Mono TC — handwritten kaiti, warm and personal, what we ship now."
        fontFamily="'LXGW WenKai Mono TC', serif"
        fontWeight={400}
        headingWeight={400}
      />

      <Hero
        label="B · 明體 — 細(Light 300)"
        description="Noto Serif TC 300 — classical Chinese serif. Editorial, refined, paper-novel feel. Most like Cormorant Garamond's register."
        fontFamily="'Noto Serif TC', serif"
        fontWeight={300}
        headingWeight={300}
      />

      <Hero
        label="C · 明體 — 標準(Regular 400)"
        description="Noto Serif TC 400 — same family, standard weight. Slightly more substantial, easier to read on mobile."
        fontFamily="'Noto Serif TC', serif"
        fontWeight={400}
        headingWeight={400}
      />

      <Hero
        label="D · 黑體 — 細(Light 300)"
        description="Noto Sans TC 300 — modern geometric sans-serif, very clean. Safe, app-like, less literary."
        fontFamily="'Noto Sans TC', sans-serif"
        fontWeight={300}
        headingWeight={400}
      />
    </div>
  );
}
