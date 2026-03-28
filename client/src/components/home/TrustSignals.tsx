/**
 * TrustSignals — Three key stats showcasing product credibility
 */

import { EXERCISES } from '@/lib/exercises';
import { useTranslation } from 'react-i18next';

const CSS = `
  .trust-section {
    padding: 72px 64px;
    background: #F9F5EE;
    border-top: 1px solid #DDD0BA;
  }
  .trust-grid {
    display: flex;
    gap: 24px;
    justify-content: center;
    max-width: 840px;
    margin: 0 auto;
  }
  .trust-card {
    flex: 1;
    max-width: 260px;
    text-align: center;
    padding: 24px 16px;
  }
  @media (max-width: 760px) {
    .trust-section { padding: 48px 24px; }
    .trust-grid { flex-direction: column; align-items: center; gap: 8px; }
    .trust-card { max-width: 100%; width: 100%; padding: 16px; display: flex; gap: 16px; align-items: center; text-align: left; }
    .trust-number { font-size: 36px !important; }
  }
`;

export default function TrustSignals() {
  const { t } = useTranslation('home');

  const STATS = [
    { number: String(EXERCISES.length), label: t('trustSignals.exercises', { count: EXERCISES.length }) },
    { number: '100%', label: t('trustSignals.freeForever') },
    { number: '0', label: t('trustSignals.noAccount') },
  ];

  return (
    <>
      <style>{CSS}</style>
      <div className="trust-section">
        <div className="trust-grid">
          {STATS.map(({ number, label }) => (
            <div key={label} className="trust-card">
              <div className="trust-number" style={{
                fontFamily: "'Cormorant Garamond', serif", fontSize: 52,
                fontWeight: 300, color: '#2C2018', lineHeight: 1, marginBottom: 8,
              }}>{number}</div>
              <p style={{
                fontFamily: "'Outfit', sans-serif", fontWeight: 300, fontSize: 14,
                color: '#7A5F3A', lineHeight: 1.5, margin: 0,
              }}>{label}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
