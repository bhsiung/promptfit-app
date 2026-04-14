/**
 * WhatItIsSection — One-paragraph "what is this thing" answer right after the hero.
 * Sets up the Free vs Pro narrative without picking sides.
 */

import { useTranslation } from 'react-i18next';

const CSS = `
  .whatitis-section {
    padding: 96px 64px 64px;
    background: #F9F5EE;
    text-align: center;
  }
  .whatitis-inner {
    max-width: 720px;
    margin: 0 auto;
  }
  @media (max-width: 760px) {
    .whatitis-section { padding: 64px 24px 40px; }
  }
`;

export default function WhatItIsSection() {
  const { t } = useTranslation('home');

  return (
    <>
      <style>{CSS}</style>
      <section className="whatitis-section">
        <div className="whatitis-inner">
          <p style={{
            fontSize: 10, letterSpacing: '0.24em',
            color: '#7D6340', textTransform: 'uppercase', marginBottom: 18,
          }}>{t('whatItIs.label')}</p>
          <h2 style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontSize: 'clamp(32px, 4.5vw, 56px)',
            fontWeight: 400, color: '#2C2018',
            lineHeight: 1.15, marginBottom: 28, whiteSpace: 'pre-line',
          }}>
            {t('whatItIs.heading')}
          </h2>
          <p style={{
            fontWeight: 300, fontSize: 17,
            color: '#6B5035', lineHeight: 1.8, margin: 0,
          }}>
            {t('whatItIs.body')}
          </p>
        </div>
      </section>
    </>
  );
}
