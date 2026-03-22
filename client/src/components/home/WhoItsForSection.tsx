/**
 * WhoItsForSection — Audience framing: "Best for" / "Not ideal for"
 */

import { Check, X } from 'lucide-react';

const BEST_FOR = [
  'People who know what they want but need structure',
  'Home or hotel gym users who want variety without subscriptions',
  'ChatGPT users looking for action-connected tools',
  'Anyone who wants to start working out in 60 seconds',
];

const NOT_FOR = [
  'Long-term periodized programming',
  'Real-time form correction',
  'Users without a ChatGPT account (though sample workouts work without one)',
];

const CSS = `
  .whofor-section {
    padding: 96px 64px;
    background: #F3EDE3;
    border-top: 1px solid #DDD0BA;
  }
  .whofor-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 28px;
    max-width: 840px;
    margin: 0 auto;
  }
  .whofor-card {
    background: #FDFAF5;
    border: 1px solid #DDD0BA;
    border-radius: 16px;
    padding: 28px;
  }
  @media (max-width: 760px) {
    .whofor-section { padding: 64px 24px; }
    .whofor-grid { grid-template-columns: 1fr; gap: 18px; }
    .whofor-card { padding: 22px; }
  }
`;

function ItemList({ items, icon: Icon, color }: {
  items: string[];
  icon: typeof Check;
  color: string;
}) {
  return (
    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
      {items.map((item, i) => (
        <li key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          <Icon style={{ width: 16, height: 16, color, flexShrink: 0, marginTop: 3 }} />
          <span style={{
            fontFamily: "'Outfit', sans-serif", fontWeight: 300, fontSize: 15,
            color: '#2C2018', lineHeight: 1.6,
          }}>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export default function WhoItsForSection() {
  return (
    <>
      <style>{CSS}</style>
      <div className="whofor-section">
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <p style={{
            fontFamily: "'Outfit', sans-serif", fontSize: 10, letterSpacing: '0.24em',
            color: '#B09878', textTransform: 'uppercase', marginBottom: 18,
          }}>Who it's for</p>
          <h2 style={{
            fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(32px, 4vw, 48px)',
            fontWeight: 400, color: '#2C2018', lineHeight: 1.1,
          }}>
            Built for <em style={{ color: '#8B6F47' }}>doers.</em>
          </h2>
        </div>
        <div className="whofor-grid">
          <div className="whofor-card">
            <h3 style={{
              fontFamily: "'Outfit', sans-serif", fontSize: 12, fontWeight: 500,
              letterSpacing: '0.12em', textTransform: 'uppercase',
              color: '#7A9070', marginBottom: 20,
            }}>Best for</h3>
            <ItemList items={BEST_FOR} icon={Check} color="#7A9070" />
          </div>
          <div className="whofor-card">
            <h3 style={{
              fontFamily: "'Outfit', sans-serif", fontSize: 12, fontWeight: 500,
              letterSpacing: '0.12em', textTransform: 'uppercase',
              color: '#B09878', marginBottom: 20,
            }}>Not ideal for</h3>
            <ItemList items={NOT_FOR} icon={X} color="#B09878" />
          </div>
        </div>
      </div>
    </>
  );
}
