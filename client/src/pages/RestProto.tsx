/**
 * RestProto — Rest screen redesign variants with next exercise preview
 * Route: /proto/demo5
 *
 * Variant A: Centered timer + bottom preview card
 * Variant B: Split layout — timer left, preview right
 * Variant C: Full-screen preview with floating timer overlay
 * Variant D: Matches Player, faded animation + info card
 * Variant E: A+D hybrid — huge timer (40%) + static next exercise card (60%), minimal & glanceable
 */

import { useState, useEffect } from 'react';
import { ExerciseAnimation } from '@/components/workout/ExerciseAnimation';
import { LiquidFill } from '@/components/workout/LiquidFill';
import { SkipForward, Play, ChevronRight, ChevronLeft, Dumbbell, Clock } from 'lucide-react';

// Mock data for prototype
const MOCK_REST = {
  remaining: 28,
  total: 30,
  currentStep: 3,
  totalSteps: 6,
};

const MOCK_NEXT = {
  exerciseId: 'reverse_lunge',
  name: '後跨弓步',
  side: '左側',
  duration: 40,
  sets: 2,
  currentSet: 1,
  muscles: ['臀肌', '股四頭肌'],
  equipment: '徒手',
  tip: '前面那隻腳的小腿盡量保持直一點，別讓膝蓋一直往前跑。',
};

const MOCK_COMPLETED = {
  exerciseId: 'bodyweight_squat',
  name: '徒手深蹲',
};

function formatTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m}:${String(s).padStart(2, '0')}` : `${s}`;
}

// ─── Variant A: Centered timer + bottom preview card ──────────────────────

function VariantA() {
  const [remaining, setRemaining] = useState(MOCK_REST.remaining);
  useEffect(() => {
    const id = setInterval(() => setRemaining(r => Math.max(0, r - 1)), 1000);
    return () => clearInterval(id);
  }, []);
  const progress = 1 - remaining / MOCK_REST.total;

  return (
    <div style={{
      height: '100dvh', background: '#F9F5EE', display: 'flex', flexDirection: 'column',
      fontFamily: "'Outfit', sans-serif",
    }}>
      {/* Top — what you just did */}
      <div style={{ padding: '16px 20px 8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 11, color: '#B09878' }}>
          {MOCK_REST.currentStep} / {MOCK_REST.totalSteps} 個動作
        </span>
        <span style={{ fontSize: 11, color: '#7A9070', fontWeight: 500 }}>
          {MOCK_COMPLETED.name} 完成
        </span>
      </div>

      {/* Progress bar */}
      <div style={{ padding: '0 20px 12px' }}>
        <div style={{ height: 4, borderRadius: 99, background: '#DDD0BA', overflow: 'hidden' }}>
          <div style={{
            height: '100%', borderRadius: 99, background: '#7A5F3A',
            width: `${(MOCK_REST.currentStep / MOCK_REST.totalSteps) * 100}%`,
            transition: 'width 0.5s ease',
          }} />
        </div>
      </div>

      {/* Center — rest timer */}
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        gap: 8, minHeight: 0,
      }}>
        <span style={{ fontSize: 11, color: '#B09878', letterSpacing: '0.2em', textTransform: 'uppercase' }}>休息</span>
        <div style={{ position: 'relative', width: 120, height: 120 }}>
          <svg width="120" height="120" viewBox="0 0 120 120" style={{ transform: 'rotate(-90deg)' }}>
            <circle cx="60" cy="60" r="52" fill="none" stroke="#EDE4D4" strokeWidth="6" />
            <circle cx="60" cy="60" r="52" fill="none" stroke="#7A9070" strokeWidth="6" strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 52}`}
              strokeDashoffset={`${2 * Math.PI * 52 * (1 - progress)}`}
              style={{ transition: 'stroke-dashoffset 1s linear' }}
            />
          </svg>
          <div style={{
            position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
          }}>
            <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 42, fontWeight: 300, color: '#2C2018' }}>
              {remaining}
            </span>
            <span style={{ fontSize: 10, color: '#B09878' }}>秒</span>
          </div>
        </div>
      </div>

      {/* Bottom — next exercise preview */}
      <div style={{
        margin: '0 16px 16px', background: '#FDFAF5', border: '1px solid #DDD0BA',
        borderRadius: 20, overflow: 'hidden',
      }}>
        <div style={{ padding: '12px 16px 8px' }}>
          <span style={{ fontSize: 10, color: '#B09878', letterSpacing: '0.15em', textTransform: 'uppercase' }}>下一個動作</span>
        </div>
        <div style={{ display: 'flex', gap: 12, padding: '0 16px 16px' }}>
          {/* Animation preview */}
          <div style={{
            width: 80, height: 80, borderRadius: 12, overflow: 'hidden',
            border: '1px solid #EDE4D4', flexShrink: 0,
          }}>
            <ExerciseAnimation exerciseId={MOCK_NEXT.exerciseId} frameIndex={0} isPlaying={false} size={300}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          {/* Info */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <h3 style={{
              fontFamily: "'Cormorant Garamond', serif", fontSize: 18, fontWeight: 400,
              color: '#2C2018', margin: '0 0 4px',
            }}>{MOCK_NEXT.name}，{MOCK_NEXT.side}</h3>
            <div style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
              <span style={{ fontSize: 11, color: '#7D6340', display: 'flex', alignItems: 'center', gap: 3 }}>
                <Clock style={{ width: 11, height: 11 }} />{MOCK_NEXT.duration}秒
              </span>
              <span style={{ fontSize: 11, color: '#7D6340' }}>
                {MOCK_NEXT.sets}組
              </span>
              <span style={{ fontSize: 11, color: '#7D6340', display: 'flex', alignItems: 'center', gap: 3 }}>
                <Dumbbell style={{ width: 11, height: 11 }} />{MOCK_NEXT.equipment}
              </span>
            </div>
            <div style={{ display: 'flex', gap: 4 }}>
              {MOCK_NEXT.muscles.map(m => (
                <span key={m} style={{
                  fontSize: 9, color: '#7A5F3A', background: '#F3EDE3',
                  border: '1px solid #DDD0BA', borderRadius: 4, padding: '2px 6px',
                }}>{m}</span>
              ))}
            </div>
          </div>
        </div>
        {/* Skip rest button */}
        <div style={{ borderTop: '1px solid #EDE4D4', padding: '10px 16px', textAlign: 'center' }}>
          <button style={{
            background: 'none', border: 'none', color: '#8B6F47', fontSize: 13,
            fontWeight: 500, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4,
          }}>
            <SkipForward style={{ width: 14, height: 14 }} />
            跳過休息
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Variant B: Split — timer left, full preview right ────────────────────

function VariantB() {
  const [remaining, setRemaining] = useState(MOCK_REST.remaining);
  useEffect(() => {
    const id = setInterval(() => setRemaining(r => Math.max(0, r - 1)), 1000);
    return () => clearInterval(id);
  }, []);
  const progress = 1 - remaining / MOCK_REST.total;

  return (
    <div style={{
      height: '100dvh', background: '#F9F5EE', display: 'flex', flexDirection: 'column',
      fontFamily: "'Outfit', sans-serif",
    }}>
      {/* Top progress */}
      <div style={{ padding: '16px 20px 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
          <span style={{ fontSize: 11, color: '#B09878' }}>{MOCK_REST.currentStep}/{MOCK_REST.totalSteps}</span>
          <span style={{ fontSize: 11, color: '#7A9070' }}>{MOCK_COMPLETED.name} ✓</span>
        </div>
        <div style={{ height: 3, borderRadius: 99, background: '#DDD0BA' }}>
          <div style={{
            height: '100%', borderRadius: 99, background: '#7A5F3A',
            width: `${(MOCK_REST.currentStep / MOCK_REST.totalSteps) * 100}%`,
          }} />
        </div>
      </div>

      {/* Main area — split layout */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: 16, gap: 12, minHeight: 0 }}>
        {/* Rest timer card */}
        <div style={{
          background: '#F3EDE3', borderRadius: 20, border: '1px solid #DDD0BA',
          padding: '24px 0', display: 'flex', flexDirection: 'column', alignItems: 'center',
        }}>
          <span style={{ fontSize: 10, color: '#B09878', letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 12 }}>休息</span>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
            <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 56, fontWeight: 300, color: '#2C2018' }}>
              {remaining}
            </span>
            <span style={{ fontSize: 12, color: '#B09878' }}>秒</span>
          </div>
          {/* Progress dots */}
          <div style={{ display: 'flex', gap: 6, marginTop: 12 }}>
            {Array.from({ length: MOCK_REST.total }).map((_, i) => (
              <div key={i} style={{
                width: i < MOCK_REST.total - remaining ? 3 : 2,
                height: i < MOCK_REST.total - remaining ? 3 : 2,
                borderRadius: '50%',
                background: i < MOCK_REST.total - remaining ? '#7A9070' : '#DDD0BA',
                transition: 'all 0.3s',
              }} />
            ))}
          </div>
        </div>

        {/* Next exercise — large preview */}
        <div style={{
          flex: 1, background: '#FDFAF5', borderRadius: 20, border: '1px solid #DDD0BA',
          overflow: 'hidden', display: 'flex', flexDirection: 'column', minHeight: 0,
        }}>
          <div style={{ padding: '12px 16px 0' }}>
            <span style={{ fontSize: 10, color: '#B09878', letterSpacing: '0.15em', textTransform: 'uppercase' }}>下一個</span>
          </div>
          {/* Animation takes remaining space */}
          <div style={{ flex: 1, minHeight: 0, position: 'relative' }}>
            <ExerciseAnimation exerciseId={MOCK_NEXT.exerciseId} frameIndex={0} isPlaying={true} size={300}
              style={{ width: '100%', height: '100%' }} />
            {/* Gradient overlay at bottom */}
            <div style={{
              position: 'absolute', bottom: 0, left: 0, right: 0, height: 80,
              background: 'linear-gradient(to top, rgba(253,250,245,0.95) 0%, transparent 100%)',
            }} />
            {/* Name overlay */}
            <div style={{ position: 'absolute', bottom: 12, left: 16, right: 16 }}>
              <h3 style={{
                fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 400,
                color: '#2C2018', margin: 0,
              }}>{MOCK_NEXT.name}，{MOCK_NEXT.side}</h3>
              <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                <span style={{ fontSize: 11, color: '#7D6340' }}>{MOCK_NEXT.duration}秒</span>
                <span style={{ fontSize: 11, color: '#7D6340' }}>{MOCK_NEXT.sets}組</span>
                {MOCK_NEXT.muscles.map(m => (
                  <span key={m} style={{
                    fontSize: 9, color: '#7A5F3A', background: 'rgba(243,237,227,0.8)',
                    borderRadius: 4, padding: '2px 6px',
                  }}>{m}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Skip button */}
      <div style={{ padding: '0 16px 20px', textAlign: 'center' }}>
        <button style={{
          width: '100%', background: '#2C2018', color: '#FDFAF5', border: 'none',
          borderRadius: 12, padding: '14px 24px', fontSize: 14, fontWeight: 500,
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
        }}>
          <SkipForward style={{ width: 14, height: 14 }} />
          跳過休息，開始下一個
        </button>
      </div>
    </div>
  );
}

// ─── Variant C: Full-screen animation + floating timer chip ───────────────

function VariantC() {
  const [remaining, setRemaining] = useState(MOCK_REST.remaining);
  useEffect(() => {
    const id = setInterval(() => setRemaining(r => Math.max(0, r - 1)), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div style={{
      height: '100dvh', background: '#F9F5EE', display: 'flex', flexDirection: 'column',
      fontFamily: "'Outfit', sans-serif", position: 'relative',
    }}>
      {/* Floating rest timer chip — top center */}
      <div style={{
        position: 'absolute', top: 16, left: '50%', transform: 'translateX(-50%)',
        zIndex: 10, display: 'flex', alignItems: 'center', gap: 8,
        background: 'rgba(44,32,24,0.85)', backdropFilter: 'blur(12px)',
        borderRadius: 99, padding: '8px 20px',
      }}>
        <span style={{ fontSize: 11, color: 'rgba(249,245,238,0.6)', letterSpacing: '0.1em' }}>休息</span>
        <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 24, fontWeight: 300, color: '#F9F5EE' }}>
          {remaining}
        </span>
        <span style={{ fontSize: 10, color: 'rgba(249,245,238,0.5)' }}>秒</span>
      </div>

      {/* Progress bar — under the chip */}
      <div style={{ position: 'absolute', top: 52, left: 20, right: 20, zIndex: 10 }}>
        <div style={{ height: 2, borderRadius: 99, background: 'rgba(221,208,186,0.4)' }}>
          <div style={{
            height: '100%', borderRadius: 99, background: '#7A9070',
            width: `${(MOCK_REST.currentStep / MOCK_REST.totalSteps) * 100}%`,
          }} />
        </div>
      </div>

      {/* Full-screen next exercise preview */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        {/* Animation area */}
        <div style={{ flex: 1, minHeight: 0, position: 'relative' }}>
          <ExerciseAnimation exerciseId={MOCK_NEXT.exerciseId} frameIndex={0} isPlaying={true} size={512}
            style={{ width: '100%', height: '100%' }} />
        </div>

        {/* Bottom info panel */}
        <div style={{
          background: '#FDFAF5', borderTop: '1px solid #DDD0BA',
          padding: '16px 20px 20px',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
            <div>
              <span style={{ fontSize: 10, color: '#B09878', letterSpacing: '0.12em', textTransform: 'uppercase' }}>下一個</span>
              <h3 style={{
                fontFamily: "'Cormorant Garamond', serif", fontSize: 26, fontWeight: 400,
                color: '#2C2018', margin: '2px 0 0',
              }}>{MOCK_NEXT.name}，{MOCK_NEXT.side}</h3>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: 20, fontWeight: 300, color: '#2C2018' }}>{MOCK_NEXT.duration}</span>
              <span style={{ fontSize: 11, color: '#B09878' }}>秒</span>
              <div style={{ fontSize: 11, color: '#7D6340' }}>第 {MOCK_NEXT.currentSet}/{MOCK_NEXT.sets} 組</div>
            </div>
          </div>

          {/* Tip */}
          <p style={{
            fontFamily: "'Cormorant Garamond', serif", fontStyle: 'italic',
            fontSize: 13, color: 'rgba(44,32,24,0.5)', lineHeight: 1.4,
            margin: '0 0 12px',
          }}>{MOCK_NEXT.tip}</p>

          {/* Muscles + Skip */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: 4 }}>
              {MOCK_NEXT.muscles.map(m => (
                <span key={m} style={{
                  fontSize: 9, color: '#7A5F3A', background: '#F3EDE3',
                  border: '1px solid #DDD0BA', borderRadius: 4, padding: '2px 6px',
                }}>{m}</span>
              ))}
            </div>
            <button style={{
              background: '#2C2018', color: '#FDFAF5', border: 'none',
              borderRadius: 10, padding: '10px 20px', fontSize: 13, fontWeight: 500,
              cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4,
            }}>
              跳過 <ChevronRight style={{ width: 14, height: 14 }} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Variant D: Emphasize REST MODE — animation fades, timer + next exercise prominent ────

function VariantD() {
  const [remaining, setRemaining] = useState(MOCK_REST.remaining);
  const [frameIdx, setFrameIdx] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setRemaining(r => Math.max(0, r - 1)), 1000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    const id = setInterval(() => setFrameIdx(i => (i + 1) % 2), 800);
    return () => clearInterval(id);
  }, []);
  const progress = remaining / MOCK_REST.total;
  const isLastThree = remaining <= 3;
  const LQ_W = 110;
  const LQ_H = 100;

  return (
    <div style={{
      height: '100dvh', background: '#F9F5EE', display: 'flex', flexDirection: 'column',
      fontFamily: "'Outfit', sans-serif",
    }}>
      {/* Header — matches Player */}
      <header style={{
        flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 20px 6px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <img src="/logo.svg" alt="" width="18" height="16" />
          <span style={{ fontSize: 16, color: '#2C2018', fontWeight: 400 }}>Prompt</span>
          <span style={{ fontSize: 16, color: '#7A5F3A', fontWeight: 300 }}>Fit</span>
        </div>
        <div style={{
          display: 'flex', gap: 2, borderRadius: 99, padding: 2,
          background: 'rgba(221,208,186,0.4)', fontSize: 11,
        }}>
          <span style={{ padding: '4px 8px', borderRadius: 99, color: '#B09878' }}>靜音</span>
          <span style={{ padding: '4px 8px', borderRadius: 99, color: '#B09878' }}>一般</span>
          <span style={{ padding: '4px 8px', borderRadius: 99, background: '#FDFAF5', color: '#2C2018', fontWeight: 500 }}>教練</span>
        </div>
      </header>

      {/* Workout progress bar — matches Player */}
      <div style={{ flexShrink: 0, padding: '0 20px 10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
          <span style={{ fontSize: 11, color: '#7D6340' }}>已過 1:03</span>
          <span style={{ fontSize: 11, color: '#7D6340' }}>還剩約 10:32</span>
        </div>
        <div style={{ height: 5, borderRadius: 99, background: '#DDD0BA', overflow: 'hidden' }}>
          <div style={{ height: '100%', borderRadius: 99, background: '#7A5F3A', width: '28%' }} />
        </div>
      </div>

      {/* Main area — EMPHASIZED REST MODE */}
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', padding: '6px 20px 16px', gap: 10 }}>
        {/* Animation card — faded, secondary role, only shows next exercise preview */}
        <div style={{
          flex: 1, minHeight: 0, borderRadius: 24, border: '1px solid #DDD0BA',
          overflow: 'hidden', position: 'relative', background: '#FDFAF5',
          opacity: 0.5,
        }}>
          <ExerciseAnimation exerciseId={MOCK_NEXT.exerciseId} frameIndex={frameIdx} isPlaying={false} size={300}
            style={{ width: '100%', height: '100%', filter: 'grayscale(40%)' }} />

          {/* Subtle "下一個" label */}
          <div style={{
            position: 'absolute', top: 12, left: '50%', transform: 'translateX(-50%)',
            fontSize: 9, color: 'rgba(249,245,238,0.5)', letterSpacing: '0.1em', textTransform: 'uppercase',
          }}>
            下一個動作預覽
          </div>
        </div>

        {/* Info card — NOW THE MAIN FOCUS — Large REST timer + next exercise tease */}
        <div style={{
          flexShrink: 0, borderRadius: 16, overflow: 'hidden',
          background: isLastThree ? '#F3EDE3' : '#FDFAF5',
          border: `1px solid ${isLastThree ? '#C04A35' : '#DDD0BA'}`,
          boxShadow: isLastThree
            ? '0 0 16px rgba(192,74,53,0.2), 0 1px 8px rgba(44,32,24,0.08)'
            : '0 1px 8px rgba(44,32,24,0.06)',
          transition: 'all 0.3s ease',
        }}>
          {/* REST MODE BADGE — Very prominent */}
          <div style={{
            padding: '12px 16px 10px',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            borderBottom: `1px solid ${isLastThree ? '#DDD0BA' : '#EDE4D4'}`,
            background: isLastThree ? 'rgba(192,74,53,0.08)' : 'transparent',
          }}>
            <span style={{
              fontSize: 13, fontWeight: 700, letterSpacing: '0.15em',
              textTransform: 'uppercase', color: isLastThree ? '#C04A35' : '#7A9070',
              animation: isLastThree ? 'pulse 0.6s ease-in-out infinite' : 'none',
            }}>
              🔔 {isLastThree ? '馬上開始' : '休息中'}
            </span>
            <span style={{
              fontSize: 11, fontWeight: 500, color: '#B09878',
              background: 'rgba(221,208,186,0.2)', padding: '3px 10px', borderRadius: 99,
            }}>
              {MOCK_REST.currentStep}/{MOCK_REST.totalSteps}
            </span>
          </div>

          {/* Grid: REST TIMER (large, left) + next exercise info (right) */}
          <div style={{ display: 'grid', gridTemplateColumns: `${LQ_W * 1.3}px 1fr` }}>
            {/* Left: BIG rest countdown timer */}
            <div style={{
              padding: '20px 16px', display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center', minHeight: LQ_H * 1.2,
              borderRight: `1px solid ${isLastThree ? '#DDD0BA' : '#EDE4D4'}`,
            }}>
              <LiquidFill progress={1 - progress} remaining={remaining} isLastThree={isLastThree}
                w={LQ_W} h={LQ_H} fontSize={52} fontWeight={400} />
            </div>

            {/* Right: next exercise info */}
            <div style={{
              padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'center',
            }}>
              <div style={{ marginBottom: 6 }}>
                <div style={{
                  fontSize: 9, color: '#B09878', fontWeight: 600, letterSpacing: '0.1em',
                  textTransform: 'uppercase', marginBottom: 4,
                }}>下一個動作</div>
                <h2 style={{
                  fontFamily: "'Cormorant Garamond', serif", fontSize: 20, fontWeight: 400,
                  color: '#2C2018', lineHeight: 1.1, margin: 0,
                }}>{MOCK_NEXT.name}</h2>
                <div style={{
                  fontSize: 11, color: '#7D6340', marginTop: 2,
                }}>{MOCK_NEXT.side}</div>
              </div>
              <div style={{
                display: 'flex', gap: 8, fontSize: 10, color: '#7D6340', flexWrap: 'wrap',
                marginBottom: 6,
              }}>
                <span>{MOCK_NEXT.duration}秒</span>
                <span>•</span>
                <span>{MOCK_NEXT.sets}組</span>
                {MOCK_NEXT.equipment !== '徒手' && (
                  <>
                    <span>•</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Dumbbell style={{ width: 9, height: 9 }} />{MOCK_NEXT.equipment}
                    </span>
                  </>
                )}
              </div>
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                {MOCK_NEXT.muscles.map(m => (
                  <span key={m} style={{
                    fontSize: 9, color: '#7A5F3A', background: '#F3EDE3',
                    border: '1px solid #DDD0BA', borderRadius: 4, padding: '2px 6px',
                  }}>{m}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Controls — Skip + Pause/Resume */}
          <div style={{
            padding: '12px 16px', borderTop: `1px solid ${isLastThree ? '#DDD0BA' : '#EDE4D4'}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
          }}>
            <button style={{
              width: 36, height: 36, borderRadius: '50%',
              background: '#F3EDE3', border: `1px solid ${isLastThree ? '#C04A35' : '#DDD0BA'}`,
              color: '#2C2018', display: 'flex', alignItems: 'center', justifyContent: 'center',
              opacity: 0.45, cursor: 'pointer', transition: 'all 0.2s',
            }}>
              <SkipForward style={{ width: 15, height: 15, transform: 'rotate(180deg)' }} />
            </button>
            <button style={{
              width: 52, height: 52, borderRadius: '50%',
              background: isLastThree ? '#C04A35' : '#2C2018', border: 'none', color: '#FDFAF5',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', boxShadow: '0 4px 14px rgba(44,32,24,0.28)',
              transition: 'all 0.3s',
            }}>
              <Play style={{ width: 18, height: 18, fill: '#FDFAF5', marginLeft: 1 }} />
            </button>
            <button style={{
              width: 36, height: 36, borderRadius: '50%',
              background: '#F3EDE3', border: `1px solid ${isLastThree ? '#C04A35' : '#DDD0BA'}`,
              color: '#2C2018', display: 'flex', alignItems: 'center', justifyContent: 'center',
              opacity: 0.45, cursor: 'pointer', transition: 'all 0.2s',
            }}>
              <SkipForward style={{ width: 15, height: 15 }} />
            </button>
          </div>
        </div>
      </div>

      {/* CSS for pulse animation */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}

// ─── Variant E: A+D Hybrid — Huge timer (40%) + static next exercise card (60%) ────

function VariantE() {
  const [remaining, setRemaining] = useState(MOCK_REST.remaining);
  useEffect(() => {
    const id = setInterval(() => setRemaining(r => Math.max(0, r - 1)), 1000);
    return () => clearInterval(id);
  }, []);
  const progress = remaining / MOCK_REST.total;
  const isLastThree = remaining <= 3;
  const LQ_W = 140;
  const LQ_H = 130;

  return (
    <div style={{
      height: '100dvh', background: '#F9F5EE', display: 'flex', flexDirection: 'column',
      fontFamily: "'Outfit', sans-serif",
    }}>
      {/* Header — matches Player */}
      <header style={{
        flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 20px 6px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <img src="/logo.svg" alt="" width="18" height="16" />
          <span style={{ fontSize: 16, color: '#2C2018', fontWeight: 400 }}>Prompt</span>
          <span style={{ fontSize: 16, color: '#7A5F3A', fontWeight: 300 }}>Fit</span>
        </div>
        <div style={{
          display: 'flex', gap: 2, borderRadius: 99, padding: 2,
          background: 'rgba(221,208,186,0.4)', fontSize: 11,
        }}>
          <span style={{ padding: '4px 8px', borderRadius: 99, color: '#B09878' }}>靜音</span>
          <span style={{ padding: '4px 8px', borderRadius: 99, color: '#B09878' }}>一般</span>
          <span style={{ padding: '4px 8px', borderRadius: 99, background: '#FDFAF5', color: '#2C2018', fontWeight: 500 }}>教練</span>
        </div>
      </header>

      {/* Workout progress bar */}
      <div style={{ flexShrink: 0, padding: '0 20px 10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
          <span style={{ fontSize: 11, color: '#7D6340' }}>已過 1:03</span>
          <span style={{ fontSize: 11, color: '#7D6340' }}>還剩約 10:32</span>
        </div>
        <div style={{ height: 5, borderRadius: 99, background: '#DDD0BA', overflow: 'hidden' }}>
          <div style={{ height: '100%', borderRadius: 99, background: '#7A5F3A', width: '28%' }} />
        </div>
      </div>

      {/* Main area — flex column, 40% timer + 60% next exercise */}
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', padding: '16px 20px', gap: 12 }}>
        {/* Section 1: Timer (60%) */}
        <div style={{
          flex: '0 0 60%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          borderRadius: 20, background: isLastThree ? '#F3EDE3' : '#FDFAF5',
          border: `1px solid ${isLastThree ? '#C04A35' : '#DDD0BA'}`,
          padding: '20px', position: 'relative',
        }}>
          {/* Badge — RESTING / 馬上開始 */}
          <div style={{
            position: 'absolute', top: 14, left: 16, right: 16,
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <span style={{
              fontSize: 13, fontWeight: 700, letterSpacing: '0.15em',
              textTransform: 'uppercase', color: isLastThree ? '#C04A35' : '#7A9070',
              animation: isLastThree ? 'pulse-badge 0.6s ease-in-out infinite' : 'none',
            }}>
              🔔 {isLastThree ? '馬上開始' : '休息中'}
            </span>
            <span style={{
              fontSize: 11, fontWeight: 500, color: '#B09878',
              background: 'rgba(221,208,186,0.2)', padding: '3px 10px', borderRadius: 99,
            }}>
              {MOCK_REST.currentStep}/{MOCK_REST.totalSteps}
            </span>
          </div>

          {/* Huge countdown timer with LiquidFill */}
          <div style={{
            position: 'relative', width: LQ_W, height: LQ_H, marginTop: 8, overflow: 'hidden', borderRadius: 12,
          }}>
            <LiquidFill progress={1 - progress} remaining={remaining} isLastThree={isLastThree}
              w={LQ_W} h={LQ_H} fontSize={80} fontWeight={300} />
          </div>
        </div>

        {/* Section 2: Next exercise card (40%) */}
        <div style={{
          flex: '0 0 40%', display: 'flex', flexDirection: 'column', minHeight: 0,
          borderRadius: 20, background: '#FDFAF5', border: '1px solid #DDD0BA',
          overflow: 'hidden',
        }}>
          {/* Header */}
          <div style={{ padding: '8px 14px 0' }}>
            <span style={{ fontSize: 9, color: '#B09878', letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 600 }}>
              下一個
            </span>
          </div>

          {/* Clean vertical info — no animation, just details */}
          <div style={{ flex: 1, minHeight: 0, padding: '10px 14px 10px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            {/* Exercise name & side */}
            <div>
              <h3 style={{
                fontFamily: "'Cormorant Garamond', serif", fontSize: 20, fontWeight: 400,
                color: '#2C2018', margin: '0 0 2px', lineHeight: 1.1,
              }}>
                {MOCK_NEXT.name}
              </h3>
              <p style={{
                fontSize: 11, color: '#7D6340', margin: '0 0 6px',
                fontWeight: 500,
              }}>
                {MOCK_NEXT.side}
              </p>
            </div>

            {/* Duration, sets, equipment — compact */}
            <div style={{
              display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 6,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#2C2018' }}>
                <Clock style={{ width: 12, height: 12, color: '#8B6F47' }} />
                <span>{MOCK_NEXT.duration}秒</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#2C2018' }}>
                <span style={{ fontWeight: 600, color: '#7A9070' }}>●</span>
                <span>{MOCK_NEXT.sets}組</span>
              </div>
              {MOCK_NEXT.equipment !== '徒手' && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#2C2018' }}>
                  <Dumbbell style={{ width: 12, height: 12, color: '#8B6F47' }} />
                  <span>{MOCK_NEXT.equipment}</span>
                </div>
              )}
            </div>

            {/* Muscles — subtle and compact */}
            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              {MOCK_NEXT.muscles.map(m => (
                <span key={m} style={{
                  fontSize: 9, color: '#7A5F3A', background: '#F3EDE3',
                  border: '1px solid #DDD0BA', borderRadius: 4, padding: '2px 6px', fontWeight: 500,
                }}>●{m}</span>
              ))}
            </div>
          </div>

          {/* Action buttons — compact */}
          <div style={{
            display: 'flex', gap: 8, justifyContent: 'space-between', paddingTop: 8,
            borderTop: '1px solid #EDE4D4', gridColumn: '1 / -1',
          }}>
            <button style={{
              flex: 1, background: 'transparent', border: '1px solid #DDD0BA', borderRadius: 8,
              padding: '8px 10px', fontSize: 11, fontWeight: 500, color: '#8B6F47',
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 3,
            }}>
              <ChevronLeft style={{ width: 12, height: 12 }} /> 上一個
            </button>
            <button style={{
              flex: 1, background: '#2C2018', color: '#FDFAF5', border: 'none', borderRadius: 8,
              padding: '8px 10px', fontSize: 11, fontWeight: 500, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 3,
            }}>
              跳過休息 <SkipForward style={{ width: 12, height: 12 }} />
            </button>
          </div>
        </div>
      </div>

      {/* CSS for pulse animation */}
      <style>{`
        @keyframes pulse-badge {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}

// ─── Proto Page ────────────────────────────────────────────────────────────

export default function RestProto() {
  const [variant, setVariant] = useState<'A' | 'B' | 'C' | 'D' | 'E'>('E');

  return (
    <div style={{ background: '#F9F5EE', minHeight: '100vh' }}>
      {/* Variant selector — fixed top */}
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        background: 'rgba(249,245,238,0.95)', backdropFilter: 'blur(10px)',
        borderBottom: '1px solid #DDD0BA', padding: '10px 20px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 16, color: '#2C2018' }}>
          Rest Screen Proto
        </span>
        <div style={{ display: 'flex', gap: 4 }}>
          {(['A', 'B', 'C', 'D', 'E'] as const).map(v => (
            <button
              key={v}
              onClick={() => setVariant(v)}
              style={{
                padding: '6px 14px', borderRadius: 8, border: '1px solid #DDD0BA',
                background: variant === v ? '#2C2018' : '#F3EDE3',
                color: variant === v ? '#FDFAF5' : '#7D6340',
                fontSize: 12, fontWeight: 500, cursor: 'pointer',
                fontFamily: "'Outfit', sans-serif",
              }}
            >{v}</button>
          ))}
        </div>
      </div>

      {/* Variant descriptions */}
      <div style={{
        padding: '56px 20px 0', maxWidth: 400, margin: '0 auto',
        fontFamily: "'Outfit', sans-serif",
      }}>
        <p style={{ fontSize: 11, color: '#B09878', textAlign: 'center', margin: '8px 0 0' }}>
          {variant === 'A' && 'A: 計時器置中 + 底部預覽卡片 — 最簡潔'}
          {variant === 'B' && 'B: 上下分區 — 計時器卡片 + 大動畫預覽'}
          {variant === 'C' && 'C: 全螢幕預覽 + 浮動計時器 — 最沈浸'}
          {variant === 'D' && 'D: 與現有 Player 一致 — 動畫預覽 + info card + 浮動休息 chip'}
          {variant === 'E' && 'E: A+D 混合（推薦）— 清晰的豎直堆疊，巨大計時器 (40%) + 靜態下一個動作卡片 (60%)'}
        </p>
      </div>

      {/* Mock phone frame */}
      <div style={{
        maxWidth: 390, margin: '12px auto 40px', borderRadius: 24,
        border: '2px solid #DDD0BA', overflow: 'hidden',
        boxShadow: '0 8px 40px rgba(44,32,24,0.08)',
      }}>
        {variant === 'A' && <VariantA />}
        {variant === 'B' && <VariantB />}
        {variant === 'C' && <VariantC />}
        {variant === 'D' && <VariantD />}
        {variant === 'E' && <VariantE />}
      </div>
    </div>
  );
}
