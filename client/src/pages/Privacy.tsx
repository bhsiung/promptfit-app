/**
 * Privacy — Privacy Policy page
 * Design: Morning Linen
 */

import Footer from '@/components/Footer';
import SiteLogo from '@/components/SiteLogo';

const LAST_UPDATED = new Intl.DateTimeFormat(undefined, { dateStyle: 'long' }).format(new Date('2026-03-08'));

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 32 }}>
      <h2 style={{
        fontFamily: "'Cormorant Garamond', serif", fontSize: 19, fontWeight: 500,
        color: '#2C2018', marginBottom: 10,
      }}>{title}</h2>
      <div style={{
        fontFamily: "'Outfit', sans-serif", fontSize: 13, color: '#2C2018',
        lineHeight: 1.75, display: 'flex', flexDirection: 'column', gap: 10,
      }}>{children}</div>
    </div>
  );
}

export default function Privacy() {
  return (
    <div style={{ background: '#F9F5EE', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <header style={{
        background: 'rgba(249,245,238,0.94)', backdropFilter: 'blur(14px)',
        borderBottom: '1px solid #DDD0BA',
        position: 'sticky', top: 0, zIndex: 100,
        padding: '14px 48px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <SiteLogo />
        <a href="/" style={{
          fontFamily: "'Outfit', sans-serif", fontSize: 13, color: '#7A5F3A',
          textDecoration: 'none', fontWeight: 500,
        }}>← Back</a>
      </header>

      <main id="main" style={{ flex: 1, maxWidth: 720, margin: '0 auto', width: '100%', padding: '48px 32px 64px' }}>
        <div style={{ marginBottom: 32 }}>
          <h1 style={{
            fontFamily: "'Cormorant Garamond', serif", fontSize: 42, fontWeight: 400,
            color: '#2C2018', lineHeight: 1.1, marginBottom: 8,
          }}>Privacy Policy</h1>
          <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 12, color: '#7D6340' }}>
            Last updated: {LAST_UPDATED}
          </p>
        </div>

        <div style={{ background: '#FDFAF5', border: '1px solid #EDE4D4', borderRadius: 16, padding: '32px 36px' }}>
          <Section title="Overview">
            <p>
              PromptFit ("we", "our", or "us") is committed to protecting your privacy. This policy explains what information we collect when you use PromptFit, how we use it, and your rights regarding that information.
            </p>
            <p>
              PromptFit does not require account registration. You can use the workout renderer and exercise library without providing any personal information.
            </p>
          </Section>

          <Section title="Information We Collect">
            <p>
              <strong style={{ color: '#2C2018', fontWeight: 600 }}>Workout plan data.</strong> When you or a GPT Action submits a workout plan via the API (<code style={{ fontFamily: 'monospace', fontSize: 11, background: '#F3EDE3', border: '1px solid #DDD0BA', borderRadius: 3, padding: '1px 5px' }}>POST /api/get-plan-id</code>), we store the plan JSON in a Redis cache. Plans are identified by a content-addressed hash (SHA-256 Base62) and are retained for up to 30 days with sliding expiration. We do not associate plans with individual users.
            </p>
            <p>
              <strong style={{ color: '#2C2018', fontWeight: 600 }}>Server logs.</strong> Our servers automatically record standard HTTP request metadata including IP address, user agent, request path, and timestamp. These logs are used for debugging and security purposes and are retained for a limited period.
            </p>
            <p>
              <strong style={{ color: '#2C2018', fontWeight: 600 }}>Analytics.</strong> We may collect anonymised usage analytics (page views, session counts) to understand how PromptFit is used. No personally identifiable information is included in these analytics.
            </p>
          </Section>

          <Section title="Information We Do Not Collect">
            <p>We do not collect, store, or process:</p>
            <ul style={{ paddingLeft: 18, margin: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
              <li>Names, email addresses, or contact information</li>
              <li>Payment information</li>
              <li>Health or biometric data</li>
              <li>Location data</li>
              <li>Cookies for tracking or advertising purposes</li>
            </ul>
          </Section>

          <Section title="How We Use Your Information">
            <p>The information we collect is used solely to:</p>
            <ul style={{ paddingLeft: 18, margin: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
              <li>Serve workout plans when you visit a play URL</li>
              <li>Maintain system reliability and diagnose errors</li>
              <li>Understand aggregate usage patterns to improve the service</li>
            </ul>
            <p>We do not sell, rent, or share your information with third parties for marketing purposes.</p>
          </Section>

          <Section title="Third-Party Services">
            <p>
              PromptFit is integrated with <strong style={{ color: '#2C2018', fontWeight: 600 }}>OpenAI's ChatGPT</strong> via a GPT Action. When you use the PromptFit GPT, your conversation is subject to OpenAI's Privacy Policy. PromptFit only receives the structured workout plan data that GPT sends to our API — we do not receive your conversation history.
            </p>
          </Section>

          <Section title="Data Retention">
            <p>
              Workout plans submitted via the API are cached for 30 days with sliding expiration. After this period, plans are automatically deleted. Server logs are retained for a limited operational period and then purged.
            </p>
          </Section>

          <Section title="Your Rights">
            <p>
              Since PromptFit does not collect personally identifiable information and does not require account registration, there is no personal data to access, correct, or delete. If you have concerns about data submitted via the API, you may contact us using the information below.
            </p>
          </Section>

          <Section title="Changes to This Policy">
            <p>
              We may update this Privacy Policy from time to time. The "Last updated" date at the top of this page reflects the most recent revision. Continued use of PromptFit after changes constitutes acceptance of the updated policy.
            </p>
          </Section>

          <Section title="Contact">
            <p>
              If you have questions about this Privacy Policy, please reach out via the PromptFit GitHub repository or the contact information provided in the app.
            </p>
          </Section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
