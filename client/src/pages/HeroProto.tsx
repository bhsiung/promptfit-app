/**
 * HeroProto — Hero image candidates for the homepage
 * Three AI-generated options for comparison
 * Route: /proto/hero
 */

const options = [
  {
    id: 1,
    src: '/hero-opt1.jpg',
    label: 'Option 1 — High-intensity',
    desc: 'Jump squat + kettlebell swing. Focused, powerful, athletic.',
  },
  {
    id: 2,
    src: '/hero-opt2.jpg',
    label: 'Option 2 — Joyful energy',
    desc: 'Synchronized jump squats, big smiles. Fun and approachable.',
  },
  {
    id: 3,
    src: '/hero-opt3.jpg',
    label: 'Option 3 — Coach moment',
    desc: 'Push-up with real strain, partner coaching intensely. Raw and motivational.',
  },
  {
    id: 4,
    src: '/hero-opt4.jpg',
    label: 'Option 4 — Back shot, deadlift',
    desc: 'Bright + clean, back angle showing muscle. Guy a bit too shredded.',
  },
  {
    id: 5,
    src: '/hero-opt5.jpg',
    label: 'Option 5 — Side profile, lunges',
    desc: 'Airy bright room, synchronized lunges facing each other. Clean but stock-y.',
  },
  {
    id: 6,
    src: '/hero-opt6.jpg',
    label: 'Option 6 — Three-quarter back, jump',
    desc: 'Most energetic — hair flying, both in motion. Bright and dynamic.',
  },
  {
    id: 7,
    src: '/hero-opt7.jpg',
    label: 'Option 7 — Kettlebell, facing each other',
    desc: '45° angle, backlit window, yoga mats. Standing at rest — not mid-swing.',
  },
  {
    id: 8,
    src: '/hero-opt8.jpg',
    label: 'Option 8 — Kettlebell, side profile',
    desc: 'Strong backlight, linen curtains. Different moves — not synchronized.',
  },
  {
    id: 9,
    src: '/hero-opt9.jpg',
    label: 'Option 9 — Kettlebell swing, top of arc',
    desc: 'Both at top of swing, backlit window, yoga mats. Closest to brief.',
  },
  {
    id: 10,
    src: '/hero-opt10.jpg',
    label: 'Option 10 — Hip hinge backswing',
    desc: 'Correct form! Both hinging forward, KB at the bottom. Facing each other — nano-banana.',
  },
  {
    id: 11,
    src: '/hero-opt11.jpg',
    label: 'Option 11 — KB at chest height',
    desc: 'Top of swing, arms extended forward. Side by side, clean bright room — nano-banana.',
  },
  {
    id: 12,
    src: '/hero-opt12.jpg',
    label: 'Option 12 — Power position, linen curtains',
    desc: 'Mid-swing, both in power stance. Warm linen backdrop, yoga mats — nano-banana.',
  },
  {
    id: 13,
    src: '/hero-opt13.jpg',
    label: 'Option 13 — Back-to-back, washed light',
    desc: '1:1, side profile, 80mm. Back-to-back facing opposite directions, linen glow.',
  },
  {
    id: 14,
    src: '/hero-opt14.jpg',
    label: 'Option 14 — Facing, arms extended',
    desc: '1:1, side profile, 80mm. Facing each other, KBs at chest height, bright backlight.',
  },
  {
    id: 15,
    src: '/hero-opt15.jpg',
    label: 'Option 15 — Side by side, washed window',
    desc: '1:1, side profile, 80mm. Both facing same direction, blown-out curtain light.',
  },
  {
    id: 16,
    src: '/hero-opt16.jpg',
    label: 'Option 16 — 45° toward woman, washed light',
    desc: 'Ultra quality. Good angle on woman. Messy floor, KB form off (overhead).',
  },
  {
    id: 17,
    src: '/hero-opt17.jpg',
    label: 'Option 17 — Side profile, linen backlight',
    desc: 'Ultra quality. Strong linen glow, clean composition. KB overhead not swing. Guy shirtless.',
  },
  {
    id: 18,
    src: '/hero-opt18.jpg',
    label: 'Option 18 — Woman foreground, 45° angle',
    desc: 'Ultra quality. Best camera angle — woman close, man behind. Warm peach light. KB overhead.',
  },
  {
    id: 19,
    src: '/hero-opt19.jpg',
    label: 'Option 19 — 45° woman foreground, 2K',
    desc: 'nano-banana 2K. Correct swing form, teal sports bra, cozy home gym. Woman faces camera.',
  },
  {
    id: 21,
    src: '/hero-opt21.jpg',
    label: 'Option 21 — Linen backlight, 2K',
    desc: 'nano-banana 2K. Woman in foreground, man behind in profile. Clean linen curtain glow.',
  },
];

export default function HeroProto() {
  return (
    <div style={{ background: '#F9F5EE', minHeight: '100vh', padding: '48px 32px', fontFamily: 'Outfit, sans-serif' }}>
      <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 36, fontWeight: 700, color: '#2C2018', marginBottom: 8 }}>
        Hero Image — 3 Options
      </h1>
      <p style={{ color: '#8B6F47', fontSize: 15, marginBottom: 48 }}>
        Pick one to ship as <code>/hero-linen.jpg</code>
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24, maxWidth: 1400 }}>
        {options.map(opt => (
          <div key={opt.id} style={{ background: '#FDFAF5', border: '1px solid #DDD0BA', borderRadius: 20, overflow: 'hidden' }}>
            <img
              src={opt.src}
              alt={opt.label}
              style={{ width: '100%', display: 'block', aspectRatio: '3/2', objectFit: 'cover' }}
            />
            <div style={{ padding: '20px 24px' }}>
              <div style={{ fontWeight: 600, fontSize: 17, color: '#2C2018', marginBottom: 4 }}>{opt.label}</div>
              <div style={{ color: '#8B6F47', fontSize: 14 }}>{opt.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
