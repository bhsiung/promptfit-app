/**
 * LiquidFill — Liquid-rise countdown widget
 * Renders into its parent container via position:absolute children (no own box).
 * Parent must have: position:relative; overflow:hidden.
 *
 * Design: Morning Linen — sage green fill, coral red in last 3 seconds.
 * Technique: two SVG wave layers scroll at different speeds + directions for an
 * organic feel. wl = w/2 ensures translation w = 2 wavelengths → seamless loop.
 */

import { useState, useEffect, useRef } from 'react';

interface LiquidFillProps {
  /** Elapsed / total (0 → 1) */
  progress: number;
  /** Remaining seconds shown as ghost number */
  remaining: number;
  isLastThree: boolean;
  /** Must match parent container's pixel width */
  w: number;
  /** Must match parent container's pixel height */
  h: number;
  /** Countdown number font size (default 38) */
  fontSize?: number;
  /** Countdown number font weight (default 300) */
  fontWeight?: number;
}

export function LiquidFill({ progress, remaining, isLastThree, w, h, fontSize = 38, fontWeight = 300 }: LiquidFillProps) {
  const [exitingNum, setExitingNum] = useState<number | null>(null);
  const prevRemaining = useRef(remaining);

  useEffect(() => {
    if (remaining !== prevRemaining.current) {
      setExitingNum(prevRemaining.current);
      prevRemaining.current = remaining;
      const t = setTimeout(() => setExitingNum(null), 300);
      return () => clearTimeout(t);
    }
  }, [remaining]);

  const color = isLastThree ? 'rgba(192,74,53,' : 'rgba(122,144,112,';
  const svgW = w * 2;
  const amp = 5;
  const band = amp * 4; // wave band height

  const fillH = h * progress;
  const solidH = Math.max(0, fillH - amp);
  const waveBottom = Math.max(0, fillH - amp);

  const wavePath = (phase: 1 | -1) => {
    const wl = w / 2; // translation w = 2 wavelengths → seamless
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
        @keyframes lf-left-${w} { to { transform: translateX(-${w}px); } }
        @keyframes lf-fade-in { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes lf-fade-out { from { opacity: 1; transform: translateY(0); } to { opacity: 0; transform: translateY(6px); } }
      `}</style>

      {/* Solid fill below the wave crest */}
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
          style={{ position: 'absolute', top: 0, left: 0, animation: `lf-left-${w} 3.5s linear infinite` }}>
          <path d={wavePath(1)} fill={`${color}0.08)`} />
        </svg>
      </div>

      {/* Countdown number */}
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ position: 'relative', height: fontSize * 1.2, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {exitingNum !== null && (
            <span
              key={`exit-${exitingNum}`}
              style={{
                position: 'absolute',
                fontFamily: "'Cormorant Garamond', serif", fontSize, fontWeight, lineHeight: 1,
                color: isLastThree ? 'rgba(192,74,53,0.9)' : 'rgba(44,32,24,0.65)',
                userSelect: 'none',
                animation: 'lf-fade-out 0.3s ease-out forwards',
              }}
            >{exitingNum}</span>
          )}
          <span
            key={`enter-${remaining}`}
            style={{
              position: 'absolute',
              fontFamily: "'Cormorant Garamond', serif", fontSize, fontWeight, lineHeight: 1,
              color: isLastThree ? 'rgba(192,74,53,0.9)' : 'rgba(44,32,24,0.65)',
              transition: 'color .3s', userSelect: 'none',
              animation: 'lf-fade-in 0.3s ease-out',
            }}
          >{remaining}</span>
        </div>
        <span style={{
          fontFamily: "'Outfit', sans-serif", fontSize: 9, letterSpacing: '0.14em', textTransform: 'uppercase',
          color: isLastThree ? 'rgba(192,74,53,0.55)' : 'rgba(44,32,24,0.3)',
          transition: 'color .3s',
          marginTop: 2,
        }}>sec</span>
      </div>
    </>
  );
}
