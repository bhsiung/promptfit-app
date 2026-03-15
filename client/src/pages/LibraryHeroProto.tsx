/**
 * LibraryHeroProto — Hero section variants for the Exercise Library page
 * Images generated with nano-banana-2
 *
 * Variant A — Slim editorial banner (21:9, compact, search sits below)
 * Variant B — Full overlay (16:9 hero with search + filters floating inside)
 * Variant C — Asymmetric split (text/search left, image right)
 *
 * Route: /proto/demo2
 */

const HERO_WIDE  = '/library-hero-wide.jpg';   // 21:9
const HERO_TALL  = '/library-hero-tall.jpg';   // 16:9

const CATEGORIES = ['All · 100', 'Lower Body · 25', 'Push · 15', 'Pull · 20', 'Core · 20', 'Conditioning · 20'];

// ─── Responsive CSS ────────────────────────────────────────────────────────────

const CSS = `
  .lhp-section { margin-bottom: 80px; }

  /* Variant C grid */
  .vC-split {
    display: grid;
    grid-template-columns: 1fr 1fr;
    border-radius: 20px;
    overflow: hidden;
    border: 1px solid #DDD0BA;
    min-height: 340px;
  }

  /* Shared filter row */
  .filter-row {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
  }

  /* Search box */
  .search-box {
    width: 100%;
    max-width: 340px;
    background: #F3EDE3;
    border: 1px solid #DDD0BA;
    border-radius: 10px;
    padding: 10px 14px 10px 36px;
    font-family: 'Outfit', sans-serif;
    font-size: 14px;
    color: #2C2018;
    outline: none;
  }
  .search-box-dark {
    background: rgba(255,255,255,0.12);
    border-color: rgba(255,255,255,0.25);
    color: #FDFAF5;
  }
  .search-box-dark::placeholder { color: rgba(253,250,245,0.55); }

  @media (max-width: 700px) {
    .vC-split { grid-template-columns: 1fr; }
    .vC-img { display: none; }
    .lhp-proto-header { padding: 20px !important; }
    .lhp-sections { padding: 32px 20px 64px !important; gap: 56px !important; }
  }
`;

// ─── Shared atoms ──────────────────────────────────────────────────────────────

function SearchIcon({ dark = false }: { dark?: boolean }) {
  return (
    <svg style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
      width="14" height="14" viewBox="0 0 16 16" fill="none">
      <circle cx="7" cy="7" r="5.5" stroke={dark ? 'rgba(253,250,245,0.6)' : '#B09878'} strokeWidth="1.5" />
      <line x1="11" y1="11" x2="15" y2="15" stroke={dark ? 'rgba(253,250,245,0.6)' : '#B09878'} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function FilterPills({ dark = false }: { dark?: boolean }) {
  return (
    <div className="filter-row">
      {CATEGORIES.map((cat, i) => (
        <button key={cat} style={{
          background: i === 0
            ? (dark ? 'rgba(253,250,245,0.9)' : '#2C2018')
            : (dark ? 'rgba(255,255,255,0.1)' : 'transparent'),
          color: i === 0
            ? (dark ? '#2C2018' : '#F9F5EE')
            : (dark ? 'rgba(253,250,245,0.75)' : '#8B6F47'),
          border: `1px solid ${i === 0
            ? 'transparent'
            : (dark ? 'rgba(255,255,255,0.2)' : '#DDD0BA')}`,
          borderRadius: 8, padding: '6px 12px',
          fontFamily: "'Outfit', sans-serif", fontSize: 12,
          cursor: 'pointer', whiteSpace: 'nowrap',
        }}>{cat}</button>
      ))}
    </div>
  );
}

function SectionLabel({ letter, title, desc }: { letter: string; title: string; desc: string }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
        <span style={{
          width: 34, height: 34, borderRadius: '50%', background: '#2C2018', color: '#F9F5EE',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: "'Cormorant Garamond', serif", fontSize: 17, fontWeight: 600, flexShrink: 0,
        }}>{letter}</span>
        <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 24, fontWeight: 400, color: '#2C2018', margin: 0 }}>{title}</h2>
      </div>
      <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 13, color: '#8B6F47', margin: '0 0 0 46px', lineHeight: 1.5 }}>{desc}</p>
    </div>
  );
}

// Stub grid to hint at the content below the hero
function GridStub() {
  return (
    <div style={{ padding: '24px 0 0', display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 12, opacity: 0.45 }}>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} style={{ background: '#EDE4D4', borderRadius: 12, aspectRatio: '1' }} />
      ))}
    </div>
  );
}

// ─── Variant A — Slim editorial banner ────────────────────────────────────────

function VariantA() {
  return (
    <div className="lhp-section">
      <SectionLabel
        letter="A"
        title="Slim Editorial Banner"
        desc="21:9 wide image, ~220px tall, text overlaid at left. Search + filters sit in the sticky header below as usual. Minimal interruption to the grid flow."
      />
      <div style={{ background: '#FDFAF5', border: '1px solid #DDD0BA', borderRadius: 20, overflow: 'hidden' }}>
        {/* Banner */}
        <div style={{ position: 'relative', width: '100%', aspectRatio: '21/9', maxHeight: 220 }}>
          <img src={HERO_WIDE} alt="Library hero" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 33%', display: 'block' }} />
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(to right, rgba(44,32,24,0.72) 0%, rgba(44,32,24,0.2) 60%, transparent 100%)',
          }} />
          <div style={{ position: 'absolute', top: 0, bottom: 0, left: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 44px' }}>
            <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, color: 'rgba(253,250,245,0.65)', letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: 8 }}>PromptFit</p>
            <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 38, fontWeight: 400, color: '#FDFAF5', lineHeight: 1.1, margin: 0, textShadow: '0 2px 10px rgba(0,0,0,0.25)' }}>Exercise Library</h1>
            <p style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 300, fontSize: 14, color: 'rgba(253,250,245,0.8)', marginTop: 8 }}>100 exercises · Browse, filter, and play</p>
          </div>
        </div>
        {/* Sticky-header simulation */}
        <div style={{ padding: '16px 28px', borderBottom: '1px solid #EDE4D4', display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <SearchIcon />
            <input className="search-box" placeholder="Search exercises, muscles…" readOnly style={{ maxWidth: 220 }} />
          </div>
          <FilterPills />
        </div>
        <GridStub />
        <div style={{ padding: '0 0 20px', textAlign: 'center' }}>
          <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, color: '#B09878' }}>↓ exercise grid continues</p>
        </div>
      </div>
    </div>
  );
}

// ─── Variant B — Full overlay with search inside the hero ─────────────────────

function VariantB() {
  return (
    <div className="lhp-section">
      <SectionLabel
        letter="B"
        title="Full Overlay"
        desc="16:9 hero, headline + search bar + filters all float inside the image. You land on the search before you see the grid. More immersive — header becomes purely nav."
      />
      <div style={{ background: '#FDFAF5', border: '1px solid #DDD0BA', borderRadius: 20, overflow: 'hidden' }}>
        {/* Hero with overlay */}
        <div style={{ position: 'relative', width: '100%', aspectRatio: '16/9', maxHeight: 440 }}>
          <img src={HERO_TALL} alt="Library hero" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 33%', display: 'block' }} />
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(to bottom, rgba(44,32,24,0.15) 0%, rgba(44,32,24,0.75) 100%)',
          }} />
          <div style={{
            position: 'absolute', bottom: 0, left: 0, right: 0,
            padding: '0 44px 36px',
            display: 'flex', flexDirection: 'column', gap: 18,
          }}>
            <div>
              <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, color: 'rgba(253,250,245,0.6)', letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: 6 }}>100 Exercises</p>
              <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 46, fontWeight: 400, color: '#FDFAF5', lineHeight: 1.05, margin: 0, textShadow: '0 2px 14px rgba(0,0,0,0.3)' }}>Exercise Library</h1>
            </div>
            {/* Search inside hero */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ position: 'relative', maxWidth: 380 }}>
                <SearchIcon dark />
                <input className="search-box search-box-dark" placeholder="Search exercises, muscles…" readOnly />
              </div>
              <FilterPills dark />
            </div>
          </div>
        </div>
        <GridStub />
        <div style={{ padding: '0 0 20px', textAlign: 'center' }}>
          <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, color: '#B09878' }}>↓ exercise grid continues</p>
        </div>
      </div>
    </div>
  );
}

// ─── Variant C — Asymmetric split ─────────────────────────────────────────────

function VariantC() {
  return (
    <div className="lhp-section">
      <SectionLabel
        letter="C"
        title="Asymmetric Split"
        desc="Warm cream panel left with headline + search + filters. Image fills the right half. Clean separation — keeps search on brand background, image as accent."
      />
      <div style={{ background: '#FDFAF5', border: '1px solid #DDD0BA', borderRadius: 20, overflow: 'hidden' }}>
        <div className="vC-split">
          {/* Left — content */}
          <div style={{ padding: '48px 44px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 24, background: '#FDFAF5' }}>
            <div>
              <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 10, color: '#B09878', letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: 8 }}>PromptFit · 100 Exercises</p>
              <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 44, fontWeight: 400, color: '#2C2018', lineHeight: 1.1, margin: 0 }}>Exercise<br />Library</h1>
              <p style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 300, fontSize: 14, color: '#8B6F47', marginTop: 12, lineHeight: 1.6 }}>Browse 100 exercises. Filter by muscle group, equipment, or category.</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ position: 'relative' }}>
                <SearchIcon />
                <input className="search-box" placeholder="Search exercises, muscles…" readOnly />
              </div>
              <FilterPills />
            </div>
          </div>
          {/* Right — image */}
          <div className="vC-img" style={{ position: 'relative', overflow: 'hidden', minHeight: 340 }}>
            <img src={HERO_TALL} alt="Library hero" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', position: 'absolute', inset: 0 }} />
          </div>
        </div>
        <GridStub />
        <div style={{ padding: '0 0 20px', textAlign: 'center' }}>
          <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, color: '#B09878' }}>↓ exercise grid continues</p>
        </div>
      </div>
    </div>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────────

export default function LibraryHeroProto() {
  return (
    <div style={{ background: '#F9F5EE', minHeight: '100vh', fontFamily: "'Outfit', sans-serif" }}>
      <style>{CSS}</style>

      <div className="lhp-proto-header" style={{ borderBottom: '1px solid #DDD0BA', padding: '28px 48px 24px', background: '#FDFAF5' }}>
        <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, color: '#B09878', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 5 }}>Proto · Demo 2</p>
        <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 32, fontWeight: 400, color: '#2C2018', margin: '0 0 6px' }}>Library Page — Hero Variants</h1>
        <p style={{ color: '#8B6F47', fontSize: 13, margin: 0 }}>
          Images via nano-banana-2 · Each variant shows the hero + a stub of the exercise grid below · Scroll to compare
        </p>
      </div>

      <div className="lhp-sections" style={{ maxWidth: 1100, margin: '0 auto', padding: '52px 48px 96px', display: 'flex', flexDirection: 'column', gap: 72 }}>
        <VariantA />
        <VariantB />
        <VariantC />
      </div>
    </div>
  );
}
