/**
 * Privacy — Privacy Policy page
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

export default function Privacy() {
  const { t } = useTranslation('privacy');
  const lp = useLocalePath();

  const notCollectList = t('infoNotCollectList', { returnObjects: true }) as string[];
  const howWeUseList = t('howWeUseList', { returnObjects: true }) as string[];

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
          <Section title={t('overview')}>
            <p>{t('overviewP1')}</p>
            <p>{t('overviewP2')}</p>
          </Section>

          <Section title={t('infoCollect')}>
            <p>
              <strong style={{ color: '#2C2018', fontWeight: 600 }}>{t('infoCollectWorkout')}</strong> {t('infoCollectWorkoutDesc')}
            </p>
            <p>
              <strong style={{ color: '#2C2018', fontWeight: 600 }}>{t('infoCollectLogs')}</strong> {t('infoCollectLogsDesc')}
            </p>
            <p>
              <strong style={{ color: '#2C2018', fontWeight: 600 }}>{t('infoCollectAnalytics')}</strong> {t('infoCollectAnalyticsDesc')}
            </p>
          </Section>

          <Section title={t('infoNotCollect')}>
            <p>{t('infoNotCollectIntro')}</p>
            <ul style={{ paddingLeft: 18, margin: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
              {notCollectList.map((item, i) => <li key={i}>{item}</li>)}
            </ul>
          </Section>

          <Section title={t('howWeUse')}>
            <p>{t('howWeUseIntro')}</p>
            <ul style={{ paddingLeft: 18, margin: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
              {howWeUseList.map((item, i) => <li key={i}>{item}</li>)}
            </ul>
            <p>{t('howWeUseNote')}</p>
          </Section>

          <Section title={t('thirdParty')}>
            <p>{t('thirdPartyDesc')}</p>
          </Section>

          <Section title={t('dataRetention')}>
            <p>{t('dataRetentionDesc')}</p>
          </Section>

          <Section title={t('yourRights')}>
            <p>{t('yourRightsDesc')}</p>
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
