/**
 * FAQSection — Accordion FAQ for the homepage
 */

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { track } from '@/lib/analytics';
import { useTranslation } from 'react-i18next';

const CSS = `
  .faq-section {
    padding: 96px 64px;
    background: #F3EDE3;
    border-top: 1px solid #DDD0BA;
  }
  .faq-list {
    max-width: 680px;
    margin: 0 auto;
  }
  .faq-item {
    border-bottom: 1px solid #DDD0BA;
  }
  .faq-trigger {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 22px 0;
    background: none;
    border: none;
    cursor: pointer;
    text-align: left;
  }
  .faq-trigger:hover .faq-q {
    color: #7A5F3A;
  }
  .faq-chevron {
    transition: transform .2s;
    flex-shrink: 0;
  }
  .faq-chevron--open {
    transform: rotate(180deg);
  }
  @media (max-width: 760px) {
    .faq-section { padding: 64px 24px; }
  }
`;

export default function FAQSection() {
  const { t } = useTranslation('home');
  const faqs = t('faq.items', { returnObjects: true }) as { q: string; a: string }[];
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggle = (i: number) => {
    if (openIndex !== i) {
      track('faq_expand', { question_index: i });
    }
    setOpenIndex(openIndex === i ? null : i);
  };

  return (
    <>
      <style>{CSS}</style>
      <div className="faq-section">
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <p style={{
            fontFamily: "'Outfit', sans-serif", fontSize: 10, letterSpacing: '0.24em',
            color: '#7D6340', textTransform: 'uppercase', marginBottom: 18,
          }}>{t('faq.label')}</p>
          <h2 style={{
            fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(32px, 4vw, 48px)',
            fontWeight: 400, color: '#2C2018', lineHeight: 1.1,
          }}>
            {t('faq.heading')}
          </h2>
        </div>
        <div className="faq-list">
          {faqs.map((faq, i) => (
            <div key={i} className="faq-item">
              <button className="faq-trigger" onClick={() => toggle(i)}>
                <span className="faq-q" style={{
                  fontFamily: "'Cormorant Garamond', serif", fontSize: 20,
                  fontWeight: 500, color: '#2C2018', lineHeight: 1.3,
                  transition: 'color .15s',
                }}>{faq.q}</span>
                <ChevronDown
                  className={`faq-chevron${openIndex === i ? ' faq-chevron--open' : ''}`}
                  style={{ width: 18, height: 18, color: '#7D6340' }}
                />
              </button>
              {openIndex === i && (
                <div style={{ paddingBottom: 22 }}>
                  <p style={{
                    fontFamily: "'Outfit', sans-serif", fontWeight: 300, fontSize: 15,
                    color: '#6B5035', lineHeight: 1.8, margin: 0,
                  }}>{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
