/**
 * PlayerProto — Player card design prototypes
 * Route: /proto
 * B  — Editorial Split + square perimeter timer
 * C  — Fork of B: liquid fill animation replaces square timer
 */

import { useState, useEffect, useRef } from 'react';
import { SkipBack, SkipForward, Pause, Play } from 'lucide-react';
import SiteLogo from '@/components/SiteLogo';

// Mock data
const EXERCISE = {
  name: 'Romanian Deadlift',
  category: 'Lower Body',
  duration: 40,
  muscles: ['Hamstrings', 'Glutes'],
  tip: 'Push the floor away as you stand — hinge at the hip, spine long.',
  set: 1,
  totalSets: 3,
};

// ─── Shared hook: ticking timer ───────────────────────────────────────────────
function useTimer(total: number) {
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(false);
  const ref = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!playing) { if (ref.current) clearInterval(ref.current); return; }
    ref.current = setInterval(() => {
      setElapsed(e => {
        if (e + 1 >= total) { setPlaying(false); return total; }
        return e + 1;
      });
    }, 1000);
    return () => { if (ref.current) clearInterval(ref.current); };
  }, [playing, total]);

  const remaining = Math.max(0, total - elapsed);
  const progress = total > 0 ? elapsed / total : 0;
  const isLastThree = remaining <= 3 && remaining > 0;
  const reset = () => { setElapsed(0); setPlaying(false); };

  return { remaining, progress, isLastThree, playing, setPlaying, reset };
}

// ─── Square perimeter timer ───────────────────────────────────────────────────
function SquareTimer({ remaining, progress, isLastThree }: { remaining: number; progress: number; isLastThree: boolean }) {
  const accent = isLastThree ? '#C04A35' : '#8B6F47';
  const sw = 4;
  const pad = sw / 2;
  const side = 108 - sw;
  const rx = 12;
  const x0 = pad, y0 = pad;
  const x1 = x0 + side;
  const y1 = y0 + side;
  const cx = x0 + side / 2;
  const perimeter = 4 * (side - 2 * rx) + 2 * Math.PI * rx;
  const dashoffset = perimeter * (1 - progress);
  const d = [
    `M ${cx},${y0}`, `L ${x1 - rx},${y0}`,
    `Q ${x1},${y0} ${x1},${y0 + rx}`, `L ${x1},${y1 - rx}`,
    `Q ${x1},${y1} ${x1 - rx},${y1}`, `L ${x0 + rx},${y1}`,
    `Q ${x0},${y1} ${x0},${y1 - rx}`, `L ${x0},${y0 + rx}`,
    `Q ${x0},${y0} ${x0 + rx},${y0}`, `L ${cx},${y0}`,
  ].join(' ');

  return (
    <div style={{ position: 'relative', width: 108, height: 108, flexShrink: 0 }}>
      <svg width="108" height="108" viewBox="0 0 108 108" style={{ position: 'absolute', inset: 0 }}>
        <path d={d} fill="none" stroke="#E8DECE" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        <path d={d} fill="none" stroke={accent} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round"
          strokeDasharray={perimeter} strokeDashoffset={dashoffset}
          style={{ transition: 'stroke-dashoffset 1s linear, stroke .3s' }} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 40, fontWeight: 300, lineHeight: 1, color: isLastThree ? accent : '#2C2018', transition: 'color .3s' }}>{remaining}</span>
        <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 10, color: '#B09878', letterSpacing: '0.12em', textTransform: 'uppercase' }}>sec</span>
      </div>
    </div>
  );
}

// ─── Liquid fill — renders absolute children into whatever container wraps it ──
// The parent div is the container; no inner box is created here.
function LiquidFill({ progress, remaining, isLastThree, w, h }: {
  progress: number; remaining: number; isLastThree: boolean; w: number; h: number;
}) {
  const color = isLastThree ? 'rgba(192,74,53,' : 'rgba(122,144,112,';
  const svgW = w * 2;
  const amp = 5;
  const band = amp * 4;

  const fillH = h * progress;
  const solidH = Math.max(0, fillH - amp);
  const waveBottom = Math.max(0, fillH - amp);

  const wavePath = (phase: 1 | -1) => {
    // wl = w/2 so translation distance w = exactly 2 wavelengths → seamless loop
    const wl = w / 2;
    const mid = band / 2;
    const cycles = svgW / wl; // = 4
    const segs = Array.from({ length: cycles }, (_, i) => {
      const x = i * wl;
      return `C ${x + wl * 0.25} ${mid - amp * phase} ${x + wl * 0.75} ${mid + amp * phase} ${x + wl} ${mid}`;
    }).join(' ');
    return `M 0 ${mid} ${segs} L ${svgW} ${band} L 0 ${band} Z`;
  };

  return (
    <>
      <style>{`
        @keyframes pf-lf-left { to { transform: translateX(-${w}px); } }
        @keyframes pf-lf-tick { from { opacity: 0; transform: translateY(-5px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>

      {/* Solid fill below the wave */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        height: solidH,
        background: `${color}0.06)`,
        transition: 'height 1s linear',
      }} />

      {/* Wave band — single layer, matches solid fill weight */}
      <div style={{
        position: 'absolute', left: 0, right: 0, height: band,
        bottom: waveBottom,
        transition: 'bottom 1s linear',
        pointerEvents: 'none', overflow: 'visible',
      }}>
        <svg width={svgW} height={band} viewBox={`0 0 ${svgW} ${band}`}
          style={{ position: 'absolute', top: 0, left: 0, animation: 'pf-lf-left 3.5s linear infinite' }}>
          <path d={wavePath(1)} fill={`${color}0.08)`} />
        </svg>
      </div>

      {/* Countdown number */}
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <span
          key={remaining}
          style={{
            fontFamily: "'Cormorant Garamond', serif", fontSize: 40, fontWeight: 300, lineHeight: 1,
            color: isLastThree ? 'rgba(192,74,53,0.9)' : 'rgba(44,32,24,0.7)',
            transition: 'color .3s', userSelect: 'none',
            animation: 'pf-lf-tick 0.25s ease-out',
          }}
        >{remaining}</span>
        <span style={{
          fontFamily: "'Outfit', sans-serif", fontSize: 9, letterSpacing: '0.14em', textTransform: 'uppercase',
          color: isLastThree ? 'rgba(192,74,53,0.6)' : 'rgba(44,32,24,0.35)',
          transition: 'color .3s',
        }}>sec</span>
      </div>
    </>
  );
}

// ─── Shared: animation box overlay — tip bottom-left, tags bottom-right ───────
function AnimationOverlay({ muscles, tip }: { muscles: string[]; tip?: string }) {
  return (
    <>
      {/* Pro tip — bottom left, italic Cormorant, rides the gradient scrim */}
      {tip && (
        <div style={{
          position: 'absolute', bottom: 12, left: 14,
          maxWidth: 'calc(100% - 160px)', // leave room for tags on the right
        }}>
          <span style={{
            fontFamily: "'Cormorant Garamond', serif", fontStyle: 'italic',
            fontSize: 13, fontWeight: 400, lineHeight: 1.3,
            color: 'rgba(44,32,24,0.62)',
            display: '-webkit-box', WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical', overflow: 'hidden',
          }}>{tip}</span>
        </div>
      )}

      {/* Muscle tags — bottom right */}
      <div style={{ position: 'absolute', bottom: 10, right: 12, display: 'flex', gap: 5, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
        {muscles.map(m => (
          <span key={m} style={{
            fontFamily: "'Outfit', sans-serif", fontSize: 10, fontWeight: 500,
            color: '#2C2018', letterSpacing: '0.03em',
            background: 'rgba(253,250,245,0.72)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            border: '1px solid rgba(221,208,186,0.55)',
            borderRadius: 99, padding: '3px 9px',
          }}>{m}</span>
        ))}
      </div>
    </>
  );
}

// ─── Shared: controller card row ─────────────────────────────────────────────
function CardControls({ playing, onToggle, onReset }: { playing: boolean; onToggle: () => void; onReset: () => void }) {
  return (
    <div style={{ padding: '14px 20px', borderTop: '1px solid #EDE4D4', display: 'flex', justifyContent: 'center', gap: 12 }}>
      <button onClick={onReset} style={{ width: 36, height: 36, borderRadius: '50%', background: '#F3EDE3', border: '1px solid #DDD0BA', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
        <SkipBack style={{ width: 14, height: 14, color: '#2C2018' }} />
      </button>
      <button onClick={onToggle} style={{ width: 50, height: 50, borderRadius: '50%', background: '#2C2018', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 4px 12px rgba(44,32,24,0.25)' }}>
        {playing ? <Pause style={{ width: 17, height: 17, fill: '#F9F5EE', color: '#F9F5EE' }} /> : <Play style={{ width: 17, height: 17, fill: '#F9F5EE', color: '#F9F5EE', marginLeft: 2 }} />}
      </button>
      <button style={{ width: 36, height: 36, borderRadius: '50%', background: '#F3EDE3', border: '1px solid #DDD0BA', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
        <SkipForward style={{ width: 14, height: 14, color: '#2C2018' }} />
      </button>
    </div>
  );
}

// ─── Variation B: Editorial Split + square perimeter timer ───────────────────
function VariantB() {
  const { remaining, progress, isLastThree, playing, setPlaying, reset } = useTimer(EXERCISE.duration);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: 320 }}>
      {/* Animation box */}
      <div style={{ position: 'relative', height: 180, borderRadius: 16, overflow: 'hidden', background: 'linear-gradient(145deg, #EDE4D4 0%, #DDD0BA 100%)', border: '1px solid #DDD0BA' }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.15 }}>
          <svg viewBox="0 0 80 120" width="80" height="120" fill="none" stroke="#2C2018" strokeWidth="2.5" strokeLinecap="round">
            <circle cx="40" cy="14" r="8" />
            <line x1="40" y1="22" x2="40" y2="68" />
            <line x1="40" y1="36" x2="20" y2="55" />
            <line x1="40" y1="36" x2="60" y2="55" />
            <line x1="40" y1="68" x2="25" y2="100" />
            <line x1="40" y1="68" x2="55" y2="100" />
          </svg>
        </div>
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 70, background: 'linear-gradient(to top, rgba(237,228,212,0.92) 0%, transparent 100%)', pointerEvents: 'none' }} />
        <AnimationOverlay muscles={EXERCISE.muscles} tip={EXERCISE.tip} />
      </div>

      {/* Controller card */}
      <div style={{ background: '#FDFAF5', border: '1px solid #DDD0BA', borderRadius: 20, overflow: 'hidden', boxShadow: '0 2px 16px rgba(44,32,24,0.08)' }}>
        <div style={{ padding: '14px 20px 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #EDE4D4' }}>
          <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 10, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#B09878' }}>{EXERCISE.category}</span>
          <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, color: '#8B6F47' }}>Set {EXERCISE.set}/{EXERCISE.totalSets}</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto' }}>
          <div style={{ padding: '18px 0 14px 20px', borderRight: '1px solid #EDE4D4', display: 'flex', alignItems: 'center' }}>
            <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, fontWeight: 400, color: '#2C2018', lineHeight: 1.1 }}>{EXERCISE.name}</span>
          </div>
          <div style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: isLastThree ? 'rgba(192,74,53,0.04)' : 'transparent', transition: 'background .3s' }}>
            <SquareTimer remaining={remaining} progress={progress} isLastThree={isLastThree} />
          </div>
        </div>
        <CardControls playing={playing} onToggle={() => setPlaying(p => !p)} onReset={reset} />
      </div>
    </div>
  );
}

// ─── Variation C: Liquid fill in the timer widget (fork of B) ────────────────
function VariantC() {
  const { remaining, progress, isLastThree, playing, setPlaying, reset } = useTimer(EXERCISE.duration);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: 320 }}>
      {/* Animation box — identical to B */}
      <div style={{ position: 'relative', height: 180, borderRadius: 16, overflow: 'hidden', background: 'linear-gradient(145deg, #EDE4D4 0%, #DDD0BA 100%)', border: '1px solid #DDD0BA' }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.15 }}>
          <svg viewBox="0 0 80 120" width="80" height="120" fill="none" stroke="#2C2018" strokeWidth="2.5" strokeLinecap="round">
            <circle cx="40" cy="14" r="8" />
            <line x1="40" y1="22" x2="40" y2="68" />
            <line x1="40" y1="36" x2="20" y2="55" />
            <line x1="40" y1="36" x2="60" y2="55" />
            <line x1="40" y1="68" x2="25" y2="100" />
            <line x1="40" y1="68" x2="55" y2="100" />
          </svg>
        </div>
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 70, background: 'linear-gradient(to top, rgba(237,228,212,0.92) 0%, transparent 100%)', pointerEvents: 'none' }} />
        <AnimationOverlay muscles={EXERCISE.muscles} tip={EXERCISE.tip} />
      </div>

      {/* Controller card — liquid fill replaces the square perimeter widget */}
      <div style={{ background: '#FDFAF5', border: '1px solid #DDD0BA', borderRadius: 20, overflow: 'hidden', boxShadow: '0 2px 16px rgba(44,32,24,0.08)' }}>
        <div style={{ padding: '14px 20px 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #EDE4D4' }}>
          <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 10, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#B09878' }}>{EXERCISE.category}</span>
          <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, color: '#8B6F47' }}>Set {EXERCISE.set}/{EXERCISE.totalSets}</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto' }}>
          <div style={{ padding: '18px 0 14px 20px', borderRight: '1px solid #EDE4D4', display: 'flex', alignItems: 'center' }}>
            <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, fontWeight: 400, color: '#2C2018', lineHeight: 1.1 }}>{EXERCISE.name}</span>
          </div>
          {/* Right column IS the liquid container — 140×132 matches VariantB's SquareTimer cell */}
          <div style={{ position: 'relative', width: 140, height: 132, overflow: 'hidden' }}>
            <LiquidFill remaining={remaining} progress={progress} isLastThree={isLastThree} w={140} h={132} />
          </div>
        </div>
        <CardControls playing={playing} onToggle={() => setPlaying(p => !p)} onReset={reset} />
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function PlayerProto() {
  return (
    <div style={{ background: '#F9F5EE', minHeight: '100vh' }}>
      <header style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: 'rgba(249,245,238,0.94)', backdropFilter: 'blur(14px)',
        borderBottom: '1px solid #DDD0BA', padding: '14px 40px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <SiteLogo />
        <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, color: '#B09878', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
          Player Card — Design Prototypes
        </span>
      </header>

      <div style={{ maxWidth: 800, margin: '0 auto', padding: '32px 40px 0' }}>
        <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 13, color: '#8B6F47', fontWeight: 300, lineHeight: 1.7 }}>
          Press <strong style={{ fontWeight: 500, color: '#2C2018' }}>▶</strong> to run timers. Last 3 seconds turn coral red.
        </p>
      </div>

      <main style={{ maxWidth: 800, margin: '0 auto', padding: '32px 40px 80px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, alignItems: 'start' }}>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
            <div style={{ textAlign: 'center' }}>
              <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 26, fontWeight: 400, color: '#2C2018', marginBottom: 4 }}>B — Square Timer</h2>
              <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 12, color: '#B09878', fontWeight: 300 }}>Perimeter traces as countdown runs</p>
            </div>
            <VariantB />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
            <div style={{ textAlign: 'center' }}>
              <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 26, fontWeight: 400, color: '#2C2018', marginBottom: 4 }}>C — Liquid Fill</h2>
              <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 12, color: '#B09878', fontWeight: 300 }}>Animation box fills like a vessel</p>
            </div>
            <VariantC />
          </div>

        </div>
      </main>
    </div>
  );
}
