/**
 * PureTypeHeroProto — Hero variants with NO imagery, pure typography.
 * Route: /proto/demo7
 *
 * Purpose: validate that typography alone can carry the hero, per user
 * direction that imagery dilutes the editorial register.
 */

const tagline = 'YOUR AI PERSONAL TRAINER';
const headingLine1 = 'A personal trainer';
const headingLine2 = 'that fits your life.';
const subtitle = 'Built for ChatGPT Plus users. Your coach in ChatGPT writes the plan; this app plays it back — timing, form cues, rest periods, all automatic.';
const ctaLabel = 'OPEN CHATGPT COACH';

/* ─── Variant A: Centered magazine masthead ───────────────────────────── */
function VariantA() {
  return (
    <div style={{
      minHeight: 640, padding: '120px 40px', background: '#F9F5EE',
      maxWidth: 1100, margin: '0 auto', textAlign: 'center',
    }}>
      <p style={{
        fontFamily: 'Outfit, sans-serif',
        fontSize: 11, letterSpacing: '0.32em', color: '#7D6340',
        textTransform: 'uppercase', marginBottom: 48, fontWeight: 400,
      }}>{tagline}</p>
      <h1 style={{
        fontFamily: "'Cormorant Garamond', serif",
        fontWeight: 300, fontSize: 'clamp(48px, 7vw, 96px)',
        lineHeight: 1.05, color: '#2C2018', margin: '0 auto',
        maxWidth: 820,
      }}>
        {headingLine1}<br />
        <em style={{ fontStyle: 'italic', color: '#7A5F3A', fontWeight: 400 }}>
          {headingLine2}
        </em>
      </h1>
      <p style={{
        fontFamily: 'Outfit, sans-serif',
        fontWeight: 300, fontSize: 15, color: '#6B5035', lineHeight: 1.8,
        maxWidth: 500, margin: '48px auto 40px',
      }}>{subtitle}</p>
      <a href="#" style={{
        fontFamily: 'Outfit, sans-serif',
        background: '#2C2018', color: '#F9F5EE', borderRadius: 12,
        padding: '14px 32px', fontSize: 13, fontWeight: 500,
        letterSpacing: '0.08em', textDecoration: 'none',
        display: 'inline-block',
      }}>{ctaLabel}</a>
    </div>
  );
}

/* ─── Variant B: Left-aligned, dramatic scale, asymmetric ─────────────── */
function VariantB() {
  return (
    <div style={{
      minHeight: 640, padding: '100px 60px', background: '#F9F5EE',
      maxWidth: 1100, margin: '0 auto',
    }}>
      <p style={{
        fontFamily: 'Outfit, sans-serif',
        fontSize: 11, letterSpacing: '0.32em', color: '#7D6340',
        textTransform: 'uppercase', marginBottom: 56, fontWeight: 400,
      }}>{tagline}</p>
      <h1 style={{
        fontFamily: "'Cormorant Garamond', serif",
        fontWeight: 300, margin: 0, color: '#2C2018',
        fontSize: 'clamp(60px, 9vw, 128px)', lineHeight: 0.95,
        letterSpacing: '-0.02em',
      }}>{headingLine1}</h1>
      <h1 style={{
        fontFamily: "'Cormorant Garamond', serif",
        fontWeight: 400, fontStyle: 'italic',
        fontSize: 'clamp(36px, 5vw, 64px)', lineHeight: 1.2,
        color: '#7A5F3A', margin: '8px 0 0 120px',
      }}>{headingLine2}</h1>
      <p style={{
        fontFamily: 'Outfit, sans-serif',
        fontWeight: 300, fontSize: 16, color: '#6B5035', lineHeight: 1.8,
        maxWidth: 460, marginTop: 64, marginBottom: 40,
      }}>{subtitle}</p>
      <a href="#" style={{
        fontFamily: 'Outfit, sans-serif',
        background: '#2C2018', color: '#F9F5EE', borderRadius: 12,
        padding: '14px 32px', fontSize: 13, fontWeight: 500,
        letterSpacing: '0.08em', textDecoration: 'none',
        display: 'inline-block',
      }}>{ctaLabel}</a>
    </div>
  );
}

/* ─── Variant C: Editorial column with hairline rules ─────────────────── */
function VariantC() {
  return (
    <div style={{
      minHeight: 640, padding: '100px 40px', background: '#F9F5EE',
      maxWidth: 1100, margin: '0 auto',
    }}>
      <div style={{ maxWidth: 640, margin: '0 auto' }}>
        <div style={{
          borderTop: '1px solid #2C2018', paddingTop: 24,
          display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
          marginBottom: 80,
        }}>
          <p style={{
            fontFamily: 'Outfit, sans-serif',
            fontSize: 11, letterSpacing: '0.32em', color: '#7D6340',
            textTransform: 'uppercase', margin: 0, fontWeight: 400,
          }}>{tagline}</p>
          <p style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontSize: 13, fontStyle: 'italic', color: '#9A8060', margin: 0,
          }}>No. 01</p>
        </div>
        <h1 style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontWeight: 400, fontSize: 'clamp(44px, 6vw, 84px)',
          lineHeight: 1.05, color: '#2C2018', margin: 0, textAlign: 'center',
        }}>
          {headingLine1}
          <br />
          <em style={{ fontStyle: 'italic', color: '#7A5F3A' }}>
            {headingLine2}
          </em>
        </h1>
        <div style={{
          width: 60, height: 1, background: '#7A5F3A',
          margin: '56px auto',
        }} />
        <p style={{
          fontFamily: 'Outfit, sans-serif',
          fontWeight: 300, fontSize: 15, color: '#6B5035', lineHeight: 1.9,
          textAlign: 'center', margin: '0 auto 48px', maxWidth: 520,
        }}>{subtitle}</p>
        <div style={{ textAlign: 'center' }}>
          <a href="#" style={{
            fontFamily: 'Outfit, sans-serif',
            background: '#2C2018', color: '#F9F5EE', borderRadius: 12,
            padding: '14px 32px', fontSize: 13, fontWeight: 500,
            letterSpacing: '0.08em', textDecoration: 'none',
            display: 'inline-block',
          }}>{ctaLabel}</a>
        </div>
      </div>
    </div>
  );
}

/* ─── Variant D: Headline breaks past the grid (editorial overset) ────── */
function VariantD() {
  return (
    <div style={{
      minHeight: 640, padding: '100px 20px', background: '#F9F5EE',
      maxWidth: 1400, margin: '0 auto', overflow: 'hidden',
    }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <p style={{
          fontFamily: 'Outfit, sans-serif',
          fontSize: 11, letterSpacing: '0.32em', color: '#7D6340',
          textTransform: 'uppercase', marginBottom: 56, fontWeight: 400,
        }}>{tagline}</p>
      </div>
      <h1 style={{
        fontFamily: "'Cormorant Garamond', serif",
        fontWeight: 300, color: '#2C2018',
        fontSize: 'clamp(72px, 11vw, 180px)', lineHeight: 0.92,
        letterSpacing: '-0.03em', margin: 0, textAlign: 'center',
        whiteSpace: 'nowrap',
      }}>{headingLine1}</h1>
      <h1 style={{
        fontFamily: "'Cormorant Garamond', serif",
        fontWeight: 400, fontStyle: 'italic', color: '#7A5F3A',
        fontSize: 'clamp(44px, 6vw, 96px)', lineHeight: 1.1,
        margin: '12px 0 0', textAlign: 'center',
      }}>{headingLine2}</h1>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <p style={{
          fontFamily: 'Outfit, sans-serif',
          fontWeight: 300, fontSize: 16, color: '#6B5035', lineHeight: 1.8,
          maxWidth: 460, marginTop: 80, marginBottom: 40,
        }}>{subtitle}</p>
        <a href="#" style={{
          fontFamily: 'Outfit, sans-serif',
          background: '#2C2018', color: '#F9F5EE', borderRadius: 12,
          padding: '14px 32px', fontSize: 13, fontWeight: 500,
          letterSpacing: '0.08em', textDecoration: 'none',
          display: 'inline-block',
        }}>{ctaLabel}</a>
      </div>
    </div>
  );
}

function Divider({ label, desc }: { label: string; desc: string }) {
  return (
    <div style={{
      padding: '32px 60px 16px', maxWidth: 1400, margin: '0 auto',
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
      }}>{desc}</p>
    </div>
  );
}

export default function PureTypeHeroProto() {
  return (
    <div style={{ background: '#F3EDE3', minHeight: '100vh', paddingBottom: 80 }}>
      <div style={{
        padding: '40px 60px', maxWidth: 1100, margin: '0 auto',
        textAlign: 'center',
      }}>
        <h2 style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontSize: 32, fontWeight: 400, color: '#2C2018', margin: 0,
        }}>Pure Type Hero — 4 variants</h2>
        <p style={{
          fontFamily: 'Outfit, sans-serif', fontSize: 13, color: '#6B5035',
          marginTop: 8,
        }}>No imagery. Typography + whitespace + hairlines only.</p>
      </div>

      <Divider label="A · Magazine masthead" desc="Centered, classic, safe. Like the cover of & Premium." />
      <VariantA />
      <Divider label="B · Dramatic scale, asymmetric" desc="Line 1 oversized, line 2 italic, offset. Feels like a book title page." />
      <VariantB />
      <Divider label="C · Editorial column with hairlines" desc='Column width, "No. 01" mark, thin rule as ornament. New Yorker feature open.' />
      <VariantC />
      <Divider label="D · Headline breaks the grid" desc="Oversized headline extends past content column. Maximum editorial drama." />
      <VariantD />
    </div>
  );
}
