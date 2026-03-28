/**
 * WhoItsForSection — Audience framing: "Best for" / "Not ideal for"
 */

import { Check, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const CSS = `
  .whofor-section {
    padding: 96px 64px;
    background: #F3EDE3;
    border-top: 1px solid #DDD0BA;
  }
  .whofor-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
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
    .whofor-grid { grid-template-columns: 1fr; gap: 14px; }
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
  const { t } = useTranslation('home');

  const BEST_FOR = [
    t('whoItsFor.bestFor1'),
    t('whoItsFor.bestFor2'),
    t('whoItsFor.bestFor3'),
    t('whoItsFor.bestFor4'),
  ];

  const NOT_FOR = [
    t('whoItsFor.notFor1'),
    t('whoItsFor.notFor2'),
    t('whoItsFor.notFor3'),
  ];

  return (
    <>
      <style>{CSS}</style>
      <div className="whofor-section">
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <p style={{
            fontFamily: "'Outfit', sans-serif", fontSize: 10, letterSpacing: '0.24em',
            color: '#7D6340', textTransform: 'uppercase', marginBottom: 18,
          }}>{t('whoItsFor.label')}</p>
          <h2 style={{
            fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(32px, 4vw, 48px)',
            fontWeight: 400, color: '#2C2018', lineHeight: 1.1,
          }}>
            {t('whoItsFor.heading')}
          </h2>
        </div>
        <div className="whofor-grid">
          <div className="whofor-card">
            <h3 style={{
              fontFamily: "'Outfit', sans-serif", fontSize: 12, fontWeight: 500,
              letterSpacing: '0.12em', textTransform: 'uppercase',
              color: '#567348', marginBottom: 20,
            }}>{t('whoItsFor.bestForLabel')}</h3>
            <ItemList items={BEST_FOR} icon={Check} color="#567348" />
          </div>
          <div className="whofor-card">
            <h3 style={{
              fontFamily: "'Outfit', sans-serif", fontSize: 12, fontWeight: 500,
              letterSpacing: '0.12em', textTransform: 'uppercase',
              color: '#7D6340', marginBottom: 20,
            }}>{t('whoItsFor.notForLabel')}</h3>
            <ItemList items={NOT_FOR} icon={X} color="#7D6340" />
          </div>
        </div>
      </div>
    </>
  );
}
