/**
 * ProSection — Introduces Pro tier with the "one app, real memory" pitch.
 * Folds in the value pillars (knows body / adapts) which were previously orphaned above the fold.
 * Design: Morning Linen — warm, conversational, screenshot-worthy.
 */

import { Brain, Repeat, Zap, Hourglass } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const CSS = `
  .pro-section {
    padding: 96px 64px;
    background: #FDFAF5;
    border-top: 1px solid #DDD0BA;
  }
  .pro-inner {
    max-width: 880px;
    margin: 0 auto;
  }
  .pro-intro {
    background: #F3EDE3;
    border: 1px solid #DDD0BA;
    border-radius: 20px;
    padding: 32px 36px;
    margin: 0 auto 56px;
    max-width: 720px;
  }
  .pro-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
  }
  .pro-card {
    background: #F9F5EE;
    border: 1px solid #E8DECE;
    border-radius: 16px;
    padding: 28px 26px;
    display: flex;
    gap: 18px;
    align-items: flex-start;
  }
  .pro-icon {
    width: 44px;
    height: 44px;
    border-radius: 12px;
    background: rgba(139,111,71,0.12);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  @media (max-width: 760px) {
    .pro-section { padding: 64px 24px; }
    .pro-intro { padding: 24px 22px; margin-bottom: 40px; }
    .pro-grid { grid-template-columns: 1fr; gap: 14px; }
    .pro-card { padding: 22px 20px; gap: 14px; }
  }
`;

export default function ProSection() {
  const { t } = useTranslation('home');

  const PILLARS = [
    {
      icon: Brain,
      title: t('proSection.pillarKnowsBody'),
      desc: t('proSection.pillarKnowsBodyDesc'),
    },
    {
      icon: Repeat,
      title: t('proSection.pillarAdapts'),
      desc: t('proSection.pillarAdaptsDesc'),
    },
    {
      icon: Zap,
      title: t('proSection.pillarOneTap'),
      desc: t('proSection.pillarOneTapDesc'),
    },
    {
      icon: Hourglass,
      title: t('proSection.pillarMemory'),
      desc: t('proSection.pillarMemoryDesc'),
    },
  ];

  return (
    <>
      <style>{CSS}</style>
      <section className="pro-section">
        <div className="pro-inner">
          <div style={{ textAlign: 'center', marginBottom: 40 }}>
            <p style={{
              fontSize: 10, letterSpacing: '0.24em',
              color: '#7D6340', textTransform: 'uppercase', marginBottom: 18,
            }}>{t('proSection.label')}</p>
            <h2 style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontSize: 'clamp(32px, 4.5vw, 56px)',
              fontWeight: 400, color: '#2C2018',
              lineHeight: 1.1, marginBottom: 0, whiteSpace: 'pre-line',
            }}>
              {t('proSection.heading')}
            </h2>
          </div>

          <div className="pro-intro">
            <p style={{
              fontWeight: 300, fontSize: 16,
              color: '#2C2018', lineHeight: 1.75, margin: 0,
            }}>
              {t('proSection.intro')}
            </p>
          </div>

          <div className="pro-grid">
            {PILLARS.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="pro-card">
                <div className="pro-icon">
                  <Icon style={{ width: 22, height: 22, color: '#7A5F3A' }} />
                </div>
                <div>
                  <h3 style={{
                    fontSize: 18, fontWeight: 500,
                    color: '#2C2018', margin: '4px 0 8px', lineHeight: 1.25,
                  }}>{title}</h3>
                  <p style={{
                    fontWeight: 300, fontSize: 14,
                    color: '#6B5035', lineHeight: 1.65, margin: 0,
                  }}>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
