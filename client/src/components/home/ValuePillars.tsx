/**
 * ValuePillars — Three key value props below the hero
 * Design: Morning Linen — Warm cream cards on surface-alt strip
 */

import { Zap, MonitorSmartphone, UserX } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const CSS = `
  .value-pillars {
    display: flex; gap: 20px;
    padding: 56px 64px;
    background: #F3EDE3;
    border-top: 1px solid #DDD0BA;
    border-bottom: 1px solid #DDD0BA;
    justify-content: center;
  }
  .value-pillar-card {
    flex: 1;
    max-width: 320px;
    background: #FDFAF5;
    border: 1px solid #DDD0BA;
    border-radius: 16px;
    padding: 28px 24px;
    text-align: center;
  }
  @media (max-width: 760px) {
    .value-pillars {
      flex-direction: column;
      align-items: center;
      padding: 40px 24px;
      gap: 14px;
    }
    .value-pillar-card {
      max-width: 100%;
      width: 100%;
      padding: 20px 20px;
      display: flex;
      gap: 16px;
      text-align: left;
      align-items: center;
    }
    .value-pillar-icon {
      margin: 0 !important;
    }
  }
`;

export default function ValuePillars() {
  const { t } = useTranslation('home');

  const PILLARS = [
    { icon: Zap, headline: t('valuePillars.knowsBody'), detail: t('valuePillars.knowsBodyDesc') },
    { icon: MonitorSmartphone, headline: t('valuePillars.adapts'), detail: t('valuePillars.adaptsDesc') },
    { icon: UserX, headline: t('valuePillars.free'), detail: t('valuePillars.freeDesc') },
  ];

  return (
    <>
      <style>{CSS}</style>
      <div className="value-pillars">
        {PILLARS.map(({ icon: Icon, headline, detail }) => (
          <div key={headline} className="value-pillar-card">
            <div className="value-pillar-icon" style={{
              width: 44, height: 44, borderRadius: '50%',
              background: 'rgba(139,111,71,0.1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 16px', flexShrink: 0,
            }}>
              <Icon style={{ width: 20, height: 20, color: '#7A5F3A' }} />
            </div>
            <div>
              <h2 style={{
                fontFamily: "'Cormorant Garamond', serif", fontSize: 20, fontWeight: 500,
                color: '#2C2018', marginBottom: 6, lineHeight: 1.2,
              }}>{headline}</h2>
              <p style={{
                fontFamily: "'Outfit', sans-serif", fontWeight: 300, fontSize: 14,
                color: '#7A5F3A', lineHeight: 1.6, margin: 0,
              }}>{detail}</p>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
