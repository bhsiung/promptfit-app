/**
 * HowItWorksProto — prototype wrapper for the How It Works section
 * Route: /proto/how-it-works
 */

import HowItWorksSection from '@/components/HowItWorksSection';

export default function HowItWorksProto() {
  return (
    <div style={{ background: '#F3EDE3', minHeight: '100vh', fontFamily: "'Outfit', sans-serif" }}>
      <div style={{ background: '#2C2018', padding: '10px 32px', display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ color: '#C4A882', fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase' }}>Proto</span>
        <span style={{ color: '#6B5035', fontSize: 11 }}>·</span>
        <span style={{ color: '#F9F5EE', fontSize: 11 }}>How It Works — live on Home page</span>
      </div>
      <div style={{ padding: '64px 48px 96px' }}>
        <HowItWorksSection />
      </div>
    </div>
  );
}
