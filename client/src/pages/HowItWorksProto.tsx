/**
 * HowItWorksProto — Step-by-step "How it works" section with UI mockups
 * Prototype for embedding into the home page
 * Route: /proto/how-it-works
 */

const steps = [
  {
    n: '01',
    label: 'Describe your workout',
    caption: 'Tell GPT what you need — muscles, duration, equipment, intensity.',
    screen: <ChatMockup />,
  },
  {
    n: '02',
    label: 'GPT builds a plan',
    caption: 'GPT calls the PromptFit API and returns a ready-to-play link.',
    screen: <ReplyMockup />,
  },
  {
    n: '03',
    label: 'Tap and move',
    caption: 'Animated, timed, guided. Opens on any device, starts immediately.',
    screen: <PlayerMockup />,
  },
];

// ─── Mockup components ────────────────────────────────────────────────────────

function ChatMockup() {
  return (
    <MockupShell title="ChatGPT">
      {/* history bubble */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 14, opacity: 0.5 }}>
        <Avatar bg="#7A9070" initials="G" />
        <Bubble bg="#F3EDE3" color="#2C2018" maxWidth={200}>
          Hey! I'm PromptFit. Describe the workout you want.
        </Bubble>
      </div>

      {/* user message */}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginBottom: 14 }}>
        <Bubble bg="#2C2018" color="#F9F5EE" maxWidth={210}>
          Give me a 20-min HIIT. No equipment, legs + core. Medium intensity.
        </Bubble>
        <Avatar bg="#B09878" initials="Y" />
      </div>

      {/* typing indicator */}
      <div style={{ display: 'flex', gap: 8 }}>
        <Avatar bg="#7A9070" initials="G" />
        <div style={{
          background: '#F3EDE3', borderRadius: '4px 12px 12px 12px',
          padding: '10px 16px', display: 'flex', gap: 5, alignItems: 'center',
        }}>
          {[0, 1, 2].map(i => (
            <div key={i} style={{
              width: 7, height: 7, borderRadius: '50%',
              background: '#B09878',
              animation: `typing-dot 1.2s ${i * 0.2}s ease-in-out infinite`,
            }} />
          ))}
        </div>
      </div>
      <style>{`
        @keyframes typing-dot {
          0%, 60%, 100% { transform: translateY(0); opacity: 0.5; }
          30% { transform: translateY(-5px); opacity: 1; }
        }
      `}</style>
    </MockupShell>
  );
}

function ReplyMockup() {
  return (
    <MockupShell title="ChatGPT">
      {/* condensed history */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 14, opacity: 0.4 }}>
        <Avatar bg="#B09878" initials="Y" />
        <Bubble bg="#2C2018" color="#F9F5EE" maxWidth={180}>
          Give me a 20-min HIIT. No equipment…
        </Bubble>
      </div>

      {/* GPT reply */}
      <div style={{ display: 'flex', gap: 8 }}>
        <Avatar bg="#7A9070" initials="G" />
        <div style={{ flex: 1 }}>
          <Bubble bg="#F3EDE3" color="#2C2018" maxWidth="100%">
            <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 12, lineHeight: 1.7 }}>
              <p style={{ margin: '0 0 10px' }}>
                Here's your 20-minute lower-body HIIT — 6 exercises, 40s on / 20s off:
              </p>
              <div style={{ fontWeight: 500, marginBottom: 8 }}>
                Squat jump · Reverse lunge · Plank · Dead bug · Mountain climber · High knees
              </div>
              <div style={{
                background: '#2C2018', borderRadius: 8, padding: '10px 14px',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10,
              }}>
                <span style={{ color: '#F9F5EE', fontSize: 11, fontFamily: 'monospace' }}>
                  promptfit.coach/play?id=…
                </span>
                <span style={{
                  background: '#8B6F47', color: '#F9F5EE', borderRadius: 6,
                  padding: '4px 10px', fontSize: 10, fontWeight: 600,
                }}>Open ↗</span>
              </div>
            </div>
          </Bubble>
        </div>
      </div>
    </MockupShell>
  );
}

function PlayerMockup() {
  return (
    <MockupShell title="PromptFit" chrome="phone">
      <div style={{ padding: '0 4px' }}>
        {/* progress bar */}
        <div style={{ height: 3, background: '#DDD0BA', borderRadius: 2, marginBottom: 16, overflow: 'hidden' }}>
          <div style={{ width: '38%', height: '100%', background: '#8B6F47', borderRadius: 2 }} />
        </div>

        {/* step info */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
          <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 9, letterSpacing: '0.15em', color: '#B09878', textTransform: 'uppercase' }}>
            3 of 6 · Work
          </span>
          <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 9, color: '#B09878' }}>
            8 min left
          </span>
        </div>

        {/* exercise name */}
        <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 400, color: '#2C2018', marginBottom: 10 }}>
          Dead Bug
        </div>

        {/* animation frame placeholder */}
        <div style={{
          width: '100%', aspectRatio: '4/3', background: '#F3EDE3',
          borderRadius: 12, border: '1px solid #DDD0BA',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          marginBottom: 12, overflow: 'hidden', position: 'relative',
        }}>
          {/* Simple stick figure frames cycling */}
          <StickFigure />
          <div style={{
            position: 'absolute', bottom: 8,
            fontFamily: "'Outfit', sans-serif", fontSize: 9,
            color: '#B09878', letterSpacing: '0.1em', textTransform: 'uppercase',
          }}>↻ Live preview</div>
        </div>

        {/* timer ring */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
          <svg width={60} height={60} viewBox="0 0 60 60">
            <circle cx={30} cy={30} r={26} fill="none" stroke="#DDD0BA" strokeWidth={4} />
            <circle cx={30} cy={30} r={26} fill="none" stroke="#8B6F47" strokeWidth={4}
              strokeDasharray={`${2 * Math.PI * 26}`}
              strokeDashoffset={`${2 * Math.PI * 26 * 0.55}`}
              strokeLinecap="round"
              transform="rotate(-90 30 30)"
            />
            <text x={30} y={35} textAnchor="middle" fill="#2C2018"
              style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 16 }}>
              18
            </text>
          </svg>
        </div>

        {/* muscle chips */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
          {['Core', 'Hip flexors', 'Spine'].map(m => (
            <span key={m} style={{
              fontFamily: "'Outfit', sans-serif", fontSize: 9,
              border: '1px solid #B0C4A8', borderRadius: 6, padding: '2px 8px', color: '#7A9070',
            }}>{m}</span>
          ))}
        </div>
      </div>
    </MockupShell>
  );
}

// ─── Shared sub-components ────────────────────────────────────────────────────

function MockupShell({ title, chrome = 'browser', children }: {
  title: string;
  chrome?: 'browser' | 'phone';
  children: React.ReactNode;
}) {
  if (chrome === 'phone') {
    return (
      <div style={{
        width: '100%', maxWidth: 280, margin: '0 auto',
        background: '#FDFAF5', borderRadius: 28, border: '6px solid #2C2018',
        overflow: 'hidden', boxShadow: '0 20px 60px rgba(44,32,24,0.18)',
      }}>
        {/* Notch bar */}
        <div style={{
          background: '#2C2018', height: 28,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <div style={{ width: 60, height: 8, background: '#3D3028', borderRadius: 4 }} />
        </div>
        {/* Status bar */}
        <div style={{
          background: '#F9F5EE', padding: '6px 16px 0',
          display: 'flex', justifyContent: 'space-between',
        }}>
          <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 9, color: '#B09878' }}>9:41</span>
          <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 9, color: '#B09878' }}>●●●</span>
        </div>
        <div style={{ background: '#F9F5EE', padding: '8px 14px 16px' }}>
          {children}
        </div>
      </div>
    );
  }
  return (
    <div style={{
      width: '100%', background: '#FDFAF5', borderRadius: 16,
      border: '1px solid #DDD0BA', overflow: 'hidden',
      boxShadow: '0 12px 48px rgba(44,32,24,0.1)',
    }}>
      {/* Browser chrome */}
      <div style={{
        background: '#F3EDE3', padding: '10px 14px',
        borderBottom: '1px solid #DDD0BA',
        display: 'flex', alignItems: 'center', gap: 8,
      }}>
        <div style={{ display: 'flex', gap: 5 }}>
          {['#C04A35', '#C4A882', '#7A9070'].map((c, i) => (
            <div key={i} style={{ width: 9, height: 9, borderRadius: '50%', background: c }} />
          ))}
        </div>
        <div style={{
          flex: 1, background: '#FDFAF5', borderRadius: 6,
          padding: '4px 10px', fontFamily: 'monospace', fontSize: 10, color: '#B09878',
        }}>{title}</div>
      </div>
      <div style={{ padding: '16px 14px' }}>
        {children}
      </div>
    </div>
  );
}

function Avatar({ bg, initials }: { bg: string; initials: string }) {
  return (
    <div style={{
      width: 26, height: 26, borderRadius: '50%', background: bg, flexShrink: 0,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: "'Outfit', sans-serif", fontSize: 9, color: '#F9F5EE', fontWeight: 600,
    }}>{initials}</div>
  );
}

function Bubble({ bg, color, maxWidth, children }: {
  bg: string; color: string; maxWidth: number | string; children: React.ReactNode;
}) {
  return (
    <div style={{
      background: bg, color, borderRadius: '12px',
      padding: '9px 12px', maxWidth,
      fontFamily: "'Outfit', sans-serif", fontSize: 12, lineHeight: 1.6,
    }}>
      {children}
    </div>
  );
}

function StickFigure() {
  return (
    <svg width={80} height={100} viewBox="0 0 80 100" style={{ opacity: 0.4 }}>
      {/* head */}
      <circle cx={40} cy={18} r={10} fill="none" stroke="#8B6F47" strokeWidth={2.5} />
      {/* body */}
      <line x1={40} y1={28} x2={40} y2={58} stroke="#8B6F47" strokeWidth={2.5} strokeLinecap="round" />
      {/* left arm */}
      <line x1={40} y1={35} x2={18} y2={50} stroke="#8B6F47" strokeWidth={2.5} strokeLinecap="round" />
      {/* right arm — raised */}
      <line x1={40} y1={35} x2={62} y2={28} stroke="#8B6F47" strokeWidth={2.5} strokeLinecap="round" />
      {/* left leg */}
      <line x1={40} y1={58} x2={24} y2={80} stroke="#8B6F47" strokeWidth={2.5} strokeLinecap="round" />
      {/* right leg — extended */}
      <line x1={40} y1={58} x2={58} y2={72} stroke="#8B6F47" strokeWidth={2.5} strokeLinecap="round" />
    </svg>
  );
}

// ─── Import ───────────────────────────────────────────────────────────────────

import React from 'react';

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function HowItWorksProto() {
  return (
    <div style={{ background: '#F9F5EE', minHeight: '100vh', fontFamily: "'Outfit', sans-serif" }}>

      {/* Proto header */}
      <div style={{
        background: '#2C2018', padding: '10px 32px',
        display: 'flex', alignItems: 'center', gap: 12,
      }}>
        <span style={{ color: '#C4A882', fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
          Proto
        </span>
        <span style={{ color: '#6B5035', fontSize: 11 }}>·</span>
        <span style={{ color: '#F9F5EE', fontSize: 11 }}>How It Works — Screenshot mockups</span>
      </div>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '64px 48px 96px' }}>

        {/* Section heading */}
        <div style={{ marginBottom: 72, textAlign: 'center' }}>
          <p style={{
            fontFamily: "'Outfit', sans-serif", fontSize: 10, letterSpacing: '0.24em',
            color: '#B09878', textTransform: 'uppercase', marginBottom: 18,
          }}>How it works</p>
          <h1 style={{
            fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(36px, 5vw, 56px)',
            fontWeight: 400, color: '#2C2018', lineHeight: 1.1, marginBottom: 20,
          }}>
            Three steps,<br /><em style={{ color: '#8B6F47' }}>zero friction.</em>
          </h1>
          <p style={{
            fontFamily: "'Outfit', sans-serif", fontWeight: 300, fontSize: 16,
            color: '#8B6F47', lineHeight: 1.8, maxWidth: 460, margin: '0 auto',
          }}>
            You describe. GPT plans. PromptFit plays. No app, no account, no friction.
          </p>
        </div>

        {/* Steps */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 80 }}>

          {/* Step 01 */}
          <StepRow
            n="01"
            label="Describe your workout"
            caption="Tell ChatGPT what you need — muscles, duration, equipment, intensity. It's just a conversation."
            flip={false}
            screen={<ChatMockup />}
          />

          {/* Connector */}
          <Connector />

          {/* Step 02 */}
          <StepRow
            n="02"
            label="GPT builds & links"
            caption="GPT calls the PromptFit API, compiles your plan, and returns a single tap-to-play link."
            flip={true}
            screen={<ReplyMockup />}
          />

          {/* Connector */}
          <Connector />

          {/* Step 03 */}
          <StepRow
            n="03"
            label="Tap and move"
            caption="Open on any device. Animated exercise demos, precise timers, automatic rest breaks."
            flip={false}
            screen={<PlayerMockup />}
          />

        </div>

        {/* Variant B: horizontal cards */}
        <div style={{
          marginTop: 120, paddingTop: 80,
          borderTop: '1px solid #DDD0BA',
        }}>
          <p style={{
            fontFamily: "'Outfit', sans-serif", fontSize: 10, letterSpacing: '0.2em',
            color: '#C4A882', textTransform: 'uppercase', marginBottom: 32, textAlign: 'center',
          }}>Variant B — horizontal compact</p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 28 }}>
            {[
              { n: '01', label: 'Describe', screen: <ChatMockup /> },
              { n: '02', label: 'GPT plans', screen: <ReplyMockup /> },
              { n: '03', label: 'Tap & go', screen: <PlayerMockup /> },
            ].map((s, i) => (
              <div key={i} style={{
                background: '#FDFAF5', border: '1px solid #DDD0BA',
                borderRadius: 20, overflow: 'hidden',
              }}>
                <div style={{ padding: '20px 20px 0', background: '#F3EDE3' }}>
                  {s.screen}
                </div>
                <div style={{ padding: '18px 22px 22px' }}>
                  <div style={{
                    fontFamily: "'Outfit', sans-serif", fontSize: 9, letterSpacing: '0.2em',
                    color: '#B09878', textTransform: 'uppercase', marginBottom: 6,
                  }}>{s.n}</div>
                  <div style={{
                    fontFamily: "'Cormorant Garamond', serif", fontSize: 20,
                    fontWeight: 500, color: '#2C2018',
                  }}>{s.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}

// ─── Layout helpers ───────────────────────────────────────────────────────────

function StepRow({ n, label, caption, flip, screen }: {
  n: string;
  label: string;
  caption: string;
  flip: boolean;
  screen: React.ReactNode;
}) {
  const text = (
    <div style={{
      display: 'flex', flexDirection: 'column', justifyContent: 'center',
      padding: flip ? '0 0 0 40px' : '0 40px 0 0',
    }}>
      <div style={{
        fontFamily: "'Cormorant Garamond', serif", fontSize: 80, fontWeight: 300,
        color: 'rgba(210,196,174,0.35)', lineHeight: 1, marginBottom: -20,
        userSelect: 'none',
      }}>{n}</div>
      <div style={{
        fontFamily: "'Outfit', sans-serif", fontSize: 10, letterSpacing: '0.2em',
        color: '#B09878', textTransform: 'uppercase', marginBottom: 14, fontWeight: 500,
      }}>Step {n}</div>
      <h2 style={{
        fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(26px, 3vw, 40px)',
        fontWeight: 400, color: '#2C2018', lineHeight: 1.2, marginBottom: 16,
      }}>{label}</h2>
      <p style={{
        fontFamily: "'Outfit', sans-serif", fontWeight: 300, fontSize: 16,
        color: '#6B5035', lineHeight: 1.85, maxWidth: 360,
      }}>{caption}</p>
    </div>
  );

  const visual = (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {screen}
    </div>
  );

  return (
    <div style={{
      display: 'grid', gridTemplateColumns: '1fr 1fr',
      gap: 48, alignItems: 'center',
    }}>
      {flip ? <>{visual}{text}</> : <>{text}{visual}</>}
    </div>
  );
}

function Connector() {
  return (
    <div style={{
      display: 'flex', justifyContent: 'center', alignItems: 'center',
      height: 40, gap: 8,
    }}>
      <div style={{ width: 1, height: 40, background: 'linear-gradient(to bottom, transparent, #DDD0BA, transparent)' }} />
      <div style={{
        fontFamily: "'Outfit', sans-serif", fontSize: 10, color: '#C4A882',
        letterSpacing: '0.1em',
      }}>↓</div>
    </div>
  );
}
