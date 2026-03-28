/**
 * WhoItsForSection — "Sound familiar?" user story cards
 * Replaced abstract best-for/not-for lists with relatable scenarios
 */

const STORIES = [
  {
    quote: "I've been doing the same 3 workouts for months.",
    answer: 'Your coach builds fresh sessions based on your goals and recent training — so you actually progress, not just repeat.',
  },
  {
    quote: "I work out at home with just dumbbells and a mat.",
    answer: 'Tell your coach your equipment once. Every workout uses exactly what you have.',
  },
  {
    quote: "I know I should train legs more, but I never know what to do.",
    answer: 'Say your weak spots. Your coach balances push, pull, lower, and core across the week — not just today.',
  },
  {
    quote: "I can't afford a trainer, but I need more than a random YouTube video.",
    answer: 'This is a real coaching conversation — your AI coach learns your body, your limits, and your goals over time. For free.',
  },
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

export default function WhoItsForSection() {
  return (
    <>
      <style>{CSS}</style>
      <div className="whofor-section">
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <p style={{
            fontFamily: "'Outfit', sans-serif", fontSize: 10, letterSpacing: '0.24em',
            color: '#7D6340', textTransform: 'uppercase', marginBottom: 18,
          }}>Sound familiar?</p>
          <h2 style={{
            fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(32px, 4vw, 48px)',
            fontWeight: 400, color: '#2C2018', lineHeight: 1.1,
          }}>
            You already work out.<br /><em style={{ color: '#7A5F3A' }}>Now do it better.</em>
          </h2>
        </div>
        <div className="whofor-grid">
          {STORIES.map(({ quote, answer }) => (
            <div key={quote} className="whofor-card">
              <p style={{
                fontFamily: "'Cormorant Garamond', serif", fontSize: 20, fontWeight: 500,
                fontStyle: 'italic', color: '#2C2018', lineHeight: 1.4,
                marginBottom: 14,
              }}>
                &ldquo;{quote}&rdquo;
              </p>
              <p style={{
                fontFamily: "'Outfit', sans-serif", fontWeight: 300, fontSize: 14,
                color: '#6B5035', lineHeight: 1.7, margin: 0,
              }}>
                {answer}
              </p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
