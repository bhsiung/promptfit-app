/**
 * DoodleHeroProto — Three hero-with-doodle layout variants for comparison
 * Route: /proto/demo6
 *
 * Purpose: validate whether Cormorant Garamond (editorial serif) works
 * alongside hand-drawn doodles. All three variants use the same copy.
 */

const tagline = 'YOUR AI PERSONAL TRAINER';
const headingLine1 = 'A personal trainer';
const headingLine2 = 'that fits your life.';
const subtitle = 'Built for ChatGPT Plus users. Your coach in ChatGPT writes the plan; this app plays it back — timing, form cues, rest periods, all automatic.';
const ctaLabel = 'OPEN CHATGPT COACH';

const D = (name: string) => `/hero-doodles/${name}-v1.png`;

function HeroText() {
  return (
    <div style={{ position: 'relative', zIndex: 2 }}>
      <p style={{
        fontFamily: 'Outfit, system-ui, sans-serif',
        fontSize: 10, letterSpacing: '0.26em', color: '#7D6340',
        textTransform: 'uppercase', marginBottom: 24, fontWeight: 400,
      }}>{tagline}</p>
      <h1 style={{
        fontFamily: "'Cormorant Garamond', serif",
        fontWeight: 400, fontSize: 'clamp(36px, 5vw, 72px)',
        lineHeight: 1.1, color: '#2C2018', marginBottom: 24, margin: 0,
      }}>
        {headingLine1}<br />
        <em style={{ fontStyle: 'italic', color: '#7A5F3A' }}>{headingLine2}</em>
      </h1>
      <p style={{
        fontFamily: 'Outfit, system-ui, sans-serif',
        fontWeight: 300, fontSize: 16, color: '#6B5035',
        lineHeight: 1.8, maxWidth: 420, marginTop: 24, marginBottom: 44,
      }}>{subtitle}</p>
      <a href="#" style={{
        fontFamily: 'Outfit, system-ui, sans-serif',
        background: '#2C2018', color: '#F9F5EE', borderRadius: 12,
        padding: '14px 32px', fontSize: 14, fontWeight: 500,
        letterSpacing: '0.04em', textDecoration: 'none',
        display: 'inline-flex', alignItems: 'center', gap: 8,
        boxShadow: '0 4px 24px rgba(44,32,24,0.22)',
      }}>{ctaLabel}</a>
    </div>
  );
}

/* ─── Variant A: Scattered margins ──────────────────────────────────────── */
function VariantA() {
  return (
    <div style={{
      position: 'relative', minHeight: 640, padding: '80px 60px',
      background: '#F9F5EE', maxWidth: 1100, margin: '0 auto',
      overflow: 'hidden',
    }}>
      <img src={D('kettlebell')} alt="" style={{
        position: 'absolute', top: 40, right: 80, width: 140, height: 140,
        opacity: 0.9,
      }} />
      <img src={D('chat_bubble')} alt="" style={{
        position: 'absolute', top: 180, right: 200, width: 110, height: 110,
        transform: 'rotate(-8deg)',
      }} />
      <img src={D('stopwatch')} alt="" style={{
        position: 'absolute', bottom: 40, right: 120, width: 100, height: 100,
        transform: 'rotate(6deg)',
      }} />
      <img src={D('sneaker')} alt="" style={{
        position: 'absolute', bottom: 120, left: 40, width: 90, height: 90,
        transform: 'rotate(-4deg)', opacity: 0.85,
      }} />
      <div style={{ maxWidth: 560 }}>
        <HeroText />
      </div>
    </div>
  );
}

/* ─── Variant B: Single dominant doodle on right ────────────────────────── */
function VariantB() {
  return (
    <div style={{
      position: 'relative', minHeight: 640, padding: '80px 60px',
      background: '#F9F5EE', maxWidth: 1100, margin: '0 auto',
      display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 40,
      alignItems: 'center',
    }}>
      <HeroText />
      <div style={{ position: 'relative', minHeight: 400 }}>
        <img src={D('kettlebell')} alt="" style={{
          width: '100%', maxWidth: 380, display: 'block',
          margin: '0 auto',
        }} />
        <img src={D('stopwatch')} alt="" style={{
          position: 'absolute', bottom: 20, right: -10, width: 90, height: 90,
          transform: 'rotate(12deg)',
        }} />
        <img src={D('chat_bubble')} alt="" style={{
          position: 'absolute', top: 0, left: -20, width: 100, height: 100,
          transform: 'rotate(-10deg)',
        }} />
      </div>
    </div>
  );
}

/* ─── Variant C: Intersection — doodles sit on/around headline letters ──── */
function VariantC() {
  return (
    <div style={{
      position: 'relative', minHeight: 640, padding: '80px 60px',
      background: '#F9F5EE', maxWidth: 1100, margin: '0 auto',
      overflow: 'hidden',
    }}>
      <img src={D('chat_bubble')} alt="" style={{
        position: 'absolute', top: 90, left: '48%', width: 130, height: 130,
        transform: 'rotate(6deg)', zIndex: 1,
      }} />
      <img src={D('kettlebell')} alt="" style={{
        position: 'absolute', top: 220, right: 180, width: 160, height: 160,
        transform: 'rotate(-3deg)', zIndex: 1,
      }} />
      <img src={D('stick_figure')} alt="" style={{
        position: 'absolute', bottom: 60, right: 60, width: 180, height: 180,
        opacity: 0.9,
      }} />
      <img src={D('water_bottle')} alt="" style={{
        position: 'absolute', bottom: 160, left: 480, width: 70, height: 70,
        transform: 'rotate(8deg)',
      }} />
      <div style={{ maxWidth: 520, position: 'relative', zIndex: 2 }}>
        <HeroText />
      </div>
    </div>
  );
}

/* ─── Variant D: Full bleed sticker cluster bottom-right ────────────────── */
function VariantD() {
  return (
    <div style={{
      position: 'relative', minHeight: 640, padding: '80px 60px',
      background: '#F9F5EE', maxWidth: 1100, margin: '0 auto',
      overflow: 'hidden',
    }}>
      <div style={{ maxWidth: 560, position: 'relative', zIndex: 2 }}>
        <HeroText />
      </div>
      <div style={{
        position: 'absolute', bottom: 0, right: 0,
        width: 420, height: 420,
      }}>
        <img src={D('kettlebell')} alt="" style={{
          position: 'absolute', bottom: 40, right: 40, width: 220, height: 220,
        }} />
        <img src={D('stopwatch')} alt="" style={{
          position: 'absolute', top: 40, right: 100, width: 120, height: 120,
          transform: 'rotate(-10deg)',
        }} />
        <img src={D('sneaker')} alt="" style={{
          position: 'absolute', bottom: 60, left: 40, width: 130, height: 130,
          transform: 'rotate(8deg)',
        }} />
        <img src={D('chat_bubble')} alt="" style={{
          position: 'absolute', top: 0, left: 80, width: 110, height: 110,
          transform: 'rotate(-6deg)',
        }} />
      </div>
    </div>
  );
}

function Divider({ label }: { label: string }) {
  return (
    <div style={{
      padding: '24px 60px 12px', maxWidth: 1100, margin: '0 auto',
      borderBottom: '1px solid #DDD0BA',
    }}>
      <p style={{
        fontFamily: 'Outfit, sans-serif',
        fontSize: 11, letterSpacing: '0.3em', textTransform: 'uppercase',
        color: '#9A8060', margin: 0,
      }}>{label}</p>
    </div>
  );
}

export default function DoodleHeroProto() {
  return (
    <div style={{ background: '#F3EDE3', minHeight: '100vh', paddingBottom: 80 }}>
      <div style={{
        padding: '40px 60px', maxWidth: 1100, margin: '0 auto',
        textAlign: 'center',
      }}>
        <h2 style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontSize: 32, fontWeight: 400, color: '#2C2018', margin: 0,
        }}>Doodle Hero — 4 Layout Variants</h2>
        <p style={{
          fontFamily: 'Outfit, sans-serif', fontSize: 13, color: '#6B5035',
          marginTop: 8,
        }}>Using v1 of each generated doodle. Testing serif × hand-drawn tension.</p>
      </div>

      <Divider label="A · Scattered margins (journal spread)" />
      <VariantA />
      <Divider label="B · Single dominant right (classic editorial)" />
      <VariantB />
      <Divider label="C · Intersection (doodles float over layout)" />
      <VariantC />
      <Divider label="D · Sticker cluster bottom-right" />
      <VariantD />
    </div>
  );
}
