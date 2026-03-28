/**
 * Terms — Terms of Service page
 * Design: Morning Linen
 */

import { useTranslation } from 'react-i18next';
import { useLocalePath } from '@/contexts/LangContext';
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

export default function Terms() {
  const { t } = useTranslation('terms');
  const lp = useLocalePath();

  const useList = t('useList', { returnObjects: true }) as string[];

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
        <a href={lp('/')} style={{
          fontFamily: "'Outfit', sans-serif", fontSize: 13, color: '#7A5F3A',
          textDecoration: 'none', fontWeight: 500,
        }}>{t('back')}</a>
      </header>

      <main id="main" style={{ flex: 1, maxWidth: 720, margin: '0 auto', width: '100%', padding: '48px 32px 64px' }}>
        <div style={{ marginBottom: 32 }}>
          <h1 style={{
            fontFamily: "'Cormorant Garamond', serif", fontSize: 42, fontWeight: 400,
            color: '#2C2018', lineHeight: 1.1, marginBottom: 8,
          }}>{t('heading')}</h1>
          <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 12, color: '#7D6340' }}>
            {t('lastUpdated', { date: LAST_UPDATED })}
          </p>
        </div>

        <div style={{ background: '#FDFAF5', border: '1px solid #EDE4D4', borderRadius: 16, padding: '32px 36px' }}>
          <Section title={t('acceptance')}>
            <p>{t('acceptanceDesc')}</p>
          </Section>

          <Section title={t('description')}>
            <p>{t('descriptionDesc')}</p>
          </Section>

          <Section title={t('use')}>
            <p>{t('useIntro')}</p>
            <ul style={{ paddingLeft: 18, margin: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
              {useList.map((item, i) => <li key={i}>{item}</li>)}
            </ul>
          </Section>

          <Section title={t('api')}>
            <p>{t('apiP1')}</p>
            <p>{t('apiP2')}</p>
          </Section>

          <Section title={t('health')}>
            <p>
              <strong style={{ color: '#2C2018', fontWeight: 600 }}>{t('healthBold')}</strong> {t('healthP1')}
            </p>
            <p>{t('healthP2')}</p>
            <p>{t('healthP3')}</p>
          </Section>

          <Section title={t('ip')}>
            <p>{t('ipDesc')}</p>
          </Section>

          <Section title={t('liability')}>
            <p>{t('liabilityDesc')}</p>
          </Section>

          <Section title={t('availability')}>
            <p>{t('availabilityDesc')}</p>
          </Section>

          <Section title={t('changes')}>
            <p>{t('changesDesc')}</p>
          </Section>

          <Section title={t('contact')}>
            <p>{t('contactDesc')}</p>
          </Section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
