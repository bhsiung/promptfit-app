/**
 * FAQSection — Accordion FAQ for the homepage
 */

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { track } from '@/lib/analytics';
import { EXERCISES } from '@/lib/exercises';

const FAQS = [
  {
    q: 'Do I need a ChatGPT Plus subscription?',
    a: 'No. PromptFit works with the free tier of ChatGPT. You just need a ChatGPT account to generate workouts. You can also try a sample workout directly on this page without any account.',
  },
  {
    q: 'What data does PromptFit receive?',
    a: 'Only your workout description — things like muscles, duration, and equipment. We never see your ChatGPT conversation, email, or any personal information. Workout plans are stored temporarily (30 days) and are not linked to any user.',
  },
  {
    q: 'Can I use it without ChatGPT?',
    a: `Yes. Browse the exercise library to explore all ${EXERCISES.length} exercises, or try the sample workout on this page. ChatGPT is just the fastest way to generate a custom workout.`,
  },
  {
    q: 'Does it work on mobile?',
    a: 'Yes. PromptFit runs entirely in your browser — phone, tablet, or desktop. No app install needed.',
  },
  {
    q: 'Is it free?',
    a: 'Yes, completely free. No subscription, no hidden costs, no premium tier.',
  },
  {
    q: 'How are workouts generated?',
    a: `ChatGPT builds a structured workout plan based on your description and sends it to PromptFit's API. PromptFit validates the exercises against a curated library of ${EXERCISES.length} movements, then renders the workout with animated demos, countdown timers, and voice cues.`,
  },
];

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
    color: #8B6F47;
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
            color: '#B09878', textTransform: 'uppercase', marginBottom: 18,
          }}>FAQ</p>
          <h2 style={{
            fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(32px, 4vw, 48px)',
            fontWeight: 400, color: '#2C2018', lineHeight: 1.1,
          }}>
            Common <em style={{ color: '#8B6F47' }}>questions.</em>
          </h2>
        </div>
        <div className="faq-list">
          {FAQS.map((faq, i) => (
            <div key={i} className="faq-item">
              <button className="faq-trigger" onClick={() => toggle(i)}>
                <span className="faq-q" style={{
                  fontFamily: "'Cormorant Garamond', serif", fontSize: 20,
                  fontWeight: 500, color: '#2C2018', lineHeight: 1.3,
                  transition: 'color .15s',
                }}>{faq.q}</span>
                <ChevronDown
                  className={`faq-chevron${openIndex === i ? ' faq-chevron--open' : ''}`}
                  style={{ width: 18, height: 18, color: '#B09878' }}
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
