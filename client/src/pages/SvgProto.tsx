/**
 * SVG vs PNG Animation Comparison — Proto
 *
 * Compares raster PNG frames vs vtracer-generated SVG frames for two exercises:
 *   • bodyweight_squat (bilateral, 2 frames)
 *   • reverse_lunge left (unilateral, 2 of 4 frames)
 *
 * Key finding: SVG + Cloudflare gzip = 60–89% smaller than PNG, infinitely sharp.
 * Route: /proto/demo3
 */

import { useState, useEffect } from 'react';

// ─── Data ──────────────────────────────────────────────────────────────────────

const EXERCISES = [
  {
    id: 'bodyweight_squat',
    label: 'Bodyweight Squat',
    subtitle: 'Bilateral · 2 frames',
    frames: [
      {
        label: 'Frame 1',
        png: '/images/exercises/bodyweight_squat_f1_stage3_008fc6cf.png',
        svg: '/images/exercises/bodyweight_squat_f1.svg',
        pngKb: 123,
        svgKb: 122,
        svgGzipKb: 41,
      },
      {
        label: 'Frame 2',
        png: '/images/exercises/bodyweight_squat_f2_stage3_a11035ed.png',
        svg: '/images/exercises/bodyweight_squat_f2.svg',
        pngKb: 120,
        svgKb: 154,
        svgGzipKb: 52,
      },
    ],
  },
  {
    id: 'reverse_lunge',
    label: 'Reverse Lunge — Left',
    subtitle: 'Unilateral · 4 frames (showing 2)',
    frames: [
      {
        label: 'Frame 1',
        png: '/images/exercises/animation_reverse_lunge_left_stage3_f1.png',
        svg: '/images/exercises/reverse_lunge_left_f1.svg',
        pngKb: 117,
        svgKb: 100,
        svgGzipKb: 34,
      },
      {
        label: 'Frame 3',
        png: '/images/exercises/animation_reverse_lunge_left_stage3_f3.png',
        svg: '/images/exercises/reverse_lunge_left_f3.svg',
        pngKb: 544,
        svgKb: 175,
        svgGzipKb: 58,
      },
    ],
  },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function SizeBar({ pngKb, svgKb, svgGzipKb }: { pngKb: number; svgKb: number; svgGzipKb: number }) {
  const maxKb = Math.max(pngKb, svgKb);
  const pngPct = (pngKb / maxKb) * 100;
  const svgPct = (svgKb / maxKb) * 100;
  const gzipPct = (svgGzipKb / maxKb) * 100;
  const saving = Math.round((1 - svgGzipKb / pngKb) * 100);

  return (
    <div style={{ marginTop: 10 }}>
      {[
        { label: `PNG`, kb: pngKb, pct: pngPct, color: '#C4A882' },
        { label: `SVG raw`, kb: svgKb, pct: svgPct, color: '#7A9070' },
        { label: `SVG gzip`, kb: svgGzipKb, pct: gzipPct, color: '#4A7060' },
      ].map(row => (
        <div key={row.label} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5 }}>
          <div style={{
            fontFamily: "'Outfit', sans-serif", fontSize: 10,
            color: '#B09878', width: 62, flexShrink: 0, textAlign: 'right',
          }}>
            {row.label}
          </div>
          <div style={{ flex: 1, background: '#EDE4D4', borderRadius: 4, height: 12, overflow: 'hidden' }}>
            <div style={{
              width: `${row.pct}%`, height: '100%',
              background: row.color, borderRadius: 4,
              transition: 'width 0.4s ease',
            }} />
          </div>
          <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 10, color: '#6B5035', width: 44 }}>
            {row.kb}K
          </div>
        </div>
      ))}
      <div style={{
        fontFamily: "'Outfit', sans-serif", fontSize: 11, fontWeight: 600,
        color: saving > 0 ? '#4A7060' : '#C04A35',
        marginTop: 4, marginLeft: 70,
      }}>
        {saving > 0 ? `↓ ${saving}% smaller (gzip over wire)` : `↑ ${-saving}% larger (gzip over wire)`}
      </div>
    </div>
  );
}

function FrameCard({ frame, animate }: { frame: typeof EXERCISES[0]['frames'][0]; animate: boolean }) {
  const [src, setSrc] = useState<'png' | 'svg'>('png');

  return (
    <div style={{
      background: '#FDFAF5', border: '1px solid #DDD0BA',
      borderRadius: 16, padding: 16, flex: 1, minWidth: 200,
    }}>
      <div style={{
        fontFamily: "'Outfit', sans-serif", fontSize: 11,
        color: '#B09878', marginBottom: 10, letterSpacing: '0.05em',
      }}>
        {frame.label}
      </div>

      {/* Toggle */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
        {(['png', 'svg'] as const).map(t => (
          <button
            key={t}
            onClick={() => setSrc(t)}
            style={{
              fontFamily: "'Outfit', sans-serif", fontSize: 11, fontWeight: 600,
              padding: '3px 10px', borderRadius: 20,
              border: `1.5px solid ${src === t ? '#2C2018' : '#DDD0BA'}`,
              background: src === t ? '#2C2018' : 'transparent',
              color: src === t ? '#F9F5EE' : '#8B6F47',
              cursor: 'pointer',
            }}
          >
            {t.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Image */}
      <div style={{
        background: 'white', borderRadius: 12, overflow: 'hidden',
        height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center',
        border: '1px solid #EDE4D4', position: 'relative',
      }}>
        <img
          src={src === 'png' ? frame.png : frame.svg}
          alt={frame.label}
          style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', padding: 12 }}
        />
        <div style={{
          position: 'absolute', top: 6, right: 6,
          background: src === 'svg' ? '#4A7060' : '#C4A882',
          color: 'white', borderRadius: 8, padding: '2px 7px',
          fontSize: 9, fontFamily: "'Outfit', sans-serif", fontWeight: 600,
          letterSpacing: '0.06em',
        }}>
          {src.toUpperCase()}
        </div>
      </div>

      {/* Size bars */}
      <SizeBar pngKb={frame.pngKb} svgKb={frame.svgKb} svgGzipKb={frame.svgGzipKb} />
    </div>
  );
}

function AnimatedCard({ frames, label }: { frames: typeof EXERCISES[0]['frames']; label: string }) {
  const [frameIdx, setFrameIdx] = useState(0);
  const [mode, setMode] = useState<'png' | 'svg'>('png');
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setFrameIdx(i => (i + 1) % frames.length), 600);
    return () => clearInterval(t);
  }, [playing, frames.length]);

  const currentFrame = frames[frameIdx];

  return (
    <div style={{
      background: '#FDFAF5', border: '1px solid #DDD0BA',
      borderRadius: 16, padding: 16,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 13, fontWeight: 600, color: '#2C2018' }}>
          {label} — Live Animation
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {(['png', 'svg'] as const).map(t => (
            <button
              key={t}
              onClick={() => setMode(t)}
              style={{
                fontFamily: "'Outfit', sans-serif", fontSize: 11, fontWeight: 600,
                padding: '3px 10px', borderRadius: 20,
                border: `1.5px solid ${mode === t ? '#2C2018' : '#DDD0BA'}`,
                background: mode === t ? '#2C2018' : 'transparent',
                color: mode === t ? '#F9F5EE' : '#8B6F47',
                cursor: 'pointer',
              }}
            >
              {t.toUpperCase()}
            </button>
          ))}
          <button
            onClick={() => setPlaying(p => !p)}
            style={{
              fontFamily: "'Outfit', sans-serif", fontSize: 11,
              padding: '3px 10px', borderRadius: 20,
              border: '1.5px solid #DDD0BA', background: 'transparent',
              color: '#8B6F47', cursor: 'pointer',
            }}
          >
            {playing ? '⏸' : '▶'}
          </button>
        </div>
      </div>

      <div style={{
        background: 'white', borderRadius: 16, height: 300, position: 'relative',
        border: '1px solid #EDE4D4', overflow: 'hidden',
      }}>
        {frames.map((frame, i) => (
          <img
            key={`${mode}-${i}`}
            src={mode === 'png' ? frame.png : frame.svg}
            alt={frame.label}
            style={{
              position: 'absolute', inset: 0,
              width: '100%', height: '100%', objectFit: 'contain', padding: 24,
              opacity: frameIdx === i ? 1 : 0,
              transition: 'opacity 200ms ease-in-out',
            }}
          />
        ))}
        <div style={{
          position: 'absolute', top: 8, right: 8,
          background: mode === 'svg' ? '#4A7060' : '#C4A882',
          color: 'white', borderRadius: 8, padding: '2px 8px',
          fontSize: 9, fontFamily: "'Outfit', sans-serif", fontWeight: 600,
          letterSpacing: '0.06em',
        }}>
          {mode.toUpperCase()} · frame {frameIdx + 1}/{frames.length}
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function SvgProto() {
  return (
    <div style={{ background: '#F9F5EE', minHeight: '100vh', fontFamily: "'Outfit', sans-serif" }}>
      {/* Header */}
      <div style={{
        padding: '24px 48px 0', borderBottom: '1px solid #DDD0BA',
        background: '#F3EDE3', marginBottom: 0,
      }}>
        <a href="/proto" style={{ fontSize: 12, color: '#B09878', textDecoration: 'none' }}>← proto index</a>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, marginTop: 12, paddingBottom: 24 }}>
          <h1 style={{
            fontFamily: "'Cormorant Garamond', serif", fontSize: 36,
            fontWeight: 400, color: '#2C2018', lineHeight: 1,
          }}>
            SVG vs PNG
          </h1>
          <p style={{ fontSize: 13, color: '#8B6F47', marginBottom: 2 }}>
            vtracer raster→vector · 2 exercises · size & quality comparison
          </p>
        </div>
      </div>

      {/* Summary banner */}
      <div style={{
        background: '#4A7060', color: 'white',
        padding: '12px 48px', display: 'flex', gap: 40, flexWrap: 'wrap',
      }}>
        {[
          { stat: '89%', label: 'max size reduction (reverse_lunge f3, gzip)' },
          { stat: '67%', label: 'avg size reduction (gzip over wire)' },
          { stat: '∞', label: 'resolution — never pixelates on 3× displays' },
          { stat: '1 file', label: 'replaces mobile_1x + mobile_2x + thumb variants' },
        ].map(s => (
          <div key={s.stat}>
            <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, lineHeight: 1 }}>{s.stat}</div>
            <div style={{ fontSize: 11, opacity: 0.8, marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Main content */}
      <div style={{ maxWidth: 1080, margin: '0 auto', padding: '40px 32px' }}>

        {EXERCISES.map(ex => (
          <div key={ex.id} style={{ marginBottom: 56 }}>
            {/* Exercise header */}
            <div style={{ marginBottom: 20 }}>
              <h2 style={{
                fontFamily: "'Cormorant Garamond', serif", fontSize: 26,
                fontWeight: 400, color: '#2C2018', marginBottom: 2,
              }}>
                {ex.label}
              </h2>
              <p style={{ fontSize: 12, color: '#B09878' }}>{ex.subtitle}</p>
            </div>

            {/* Frame-by-frame comparison */}
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 20 }}>
              {ex.frames.map((frame, i) => (
                <FrameCard key={i} frame={frame} animate={false} />
              ))}
            </div>

            {/* Animated comparison */}
            <AnimatedCard frames={ex.frames} label={ex.label} />
          </div>
        ))}

        {/* Findings */}
        <div style={{
          background: '#F3EDE3', border: '1px solid #DDD0BA',
          borderRadius: 16, padding: '28px 32px',
        }}>
          <h2 style={{
            fontFamily: "'Cormorant Garamond', serif", fontSize: 22,
            fontWeight: 500, color: '#2C2018', marginBottom: 16,
          }}>
            Findings & Recommendation
          </h2>
          {/* Tool comparison table */}
          <div style={{ overflowX: 'auto', marginBottom: 20 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, fontFamily: "'Outfit', sans-serif" }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #DDD0BA' }}>
                  {['Frame', 'PNG', 'vtracer raw', 'vtracer gzip', 'autotrace raw', 'autotrace gzip'].map(h => (
                    <th key={h} style={{ padding: '6px 10px', textAlign: 'left', color: '#B09878', fontWeight: 500 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  { frame: 'bodyweight_squat f1', png: '124K', vtRaw: '124K', vtGzip: '41K', atRaw: '244K', atGzip: '41K' },
                  { frame: 'reverse_lunge left f1', png: '120K', vtRaw: '100K', vtGzip: '34K', atRaw: '236K', atGzip: '39K' },
                  { frame: 'reverse_lunge left f3', png: '548K', vtRaw: '176K', vtGzip: '58K', atRaw: '320K', atGzip: '55K' },
                ].map((row, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #EDE4D4' }}>
                    <td style={{ padding: '7px 10px', color: '#6B5035' }}>{row.frame}</td>
                    <td style={{ padding: '7px 10px', color: '#B09878' }}>{row.png}</td>
                    <td style={{ padding: '7px 10px', color: '#4A7060', fontWeight: 500 }}>{row.vtRaw}</td>
                    <td style={{ padding: '7px 10px', color: '#4A7060', fontWeight: 700 }}>{row.vtGzip}</td>
                    <td style={{ padding: '7px 10px', color: '#8B6F47' }}>{row.atRaw}</td>
                    <td style={{ padding: '7px 10px', color: '#8B6F47' }}>{row.atGzip}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p style={{ fontSize: 11, color: '#B09878', marginTop: 6 }}>
              autotrace also reports "wrong version of pstoedit" — not fully supported on Apple Silicon.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#4A7060', marginBottom: 8 }}>✓ vtracer wins</div>
              <ul style={{ fontSize: 13, color: '#6B5035', lineHeight: 1.9, paddingLeft: 16, margin: 0 }}>
                <li>60–89% smaller after gzip (HTTP2 serves gzip by default)</li>
                <li>Infinitely sharp — one file covers 1×, 2×, 3× displays</li>
                <li>Eliminates mobile_1x / mobile_2x / thumb variants</li>
                <li>Raw SVG 2× smaller than autotrace; gzip ties or wins</li>
                <li>Native macOS Apple Silicon binary, no pstoedit dependency</li>
              </ul>
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#C04A35', marginBottom: 8 }}>⚠ Caveats</div>
              <ul style={{ fontSize: 13, color: '#6B5035', lineHeight: 1.9, paddingLeft: 16, margin: 0 }}>
                <li>Raw SVG ≈ same or larger than PNG (gzip required for win)</li>
                <li>Depends on Cloudflare gzip — local dev may serve raw size</li>
                <li>Quality check: inspect fine edges (hair, face) before shipping</li>
                <li>Conversion must be automated into deploy-exercise skill</li>
              </ul>
            </div>
          </div>
          <div style={{
            marginTop: 20, padding: '12px 16px',
            background: '#4A7060', borderRadius: 10, color: 'white',
            fontSize: 13, lineHeight: 1.6,
          }}>
            <strong>Recommendation:</strong> Add vtracer to the <code>deploy-exercise</code> skill pipeline.
            Generate SVG alongside PNG for next batch of exercises. A/B test with detail page
            to confirm visual parity before full migration.
          </div>
        </div>
      </div>
    </div>
  );
}
