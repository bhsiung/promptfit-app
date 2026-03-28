/**
 * About — About PromptFit page
 * Design: Morning Linen
 */

import { Zap, Link2, Dumbbell, Code2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocalePath } from '@/contexts/LangContext';
import Footer from '@/components/Footer';
import SiteLogo from '@/components/SiteLogo';

export default function About() {
  const { t } = useTranslation('about');
  const lp = useLocalePath();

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
        {/* Hero */}
        <div style={{ marginBottom: 40 }}>
          <h1 style={{
            fontFamily: "'Cormorant Garamond', serif", fontSize: 42, fontWeight: 400,
            color: '#2C2018', lineHeight: 1.1, marginBottom: 14,
          }}>{t('heading')}</h1>
          <p style={{
            fontFamily: "'Outfit', sans-serif", fontSize: 16, color: '#7A5F3A',
            lineHeight: 1.7,
          }}>
            {t('intro')}
          </p>
        </div>

        {/* What it is */}
        <div style={{
          background: '#FDFAF5', border: '1px solid #EDE4D4', borderRadius: 16,
          padding: '28px 32px', marginBottom: 16,
        }}>
          <h2 style={{
            fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 500,
            color: '#2C2018', marginBottom: 14,
          }}>{t('whatIsIt')}</h2>
          <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 14, color: '#2C2018', lineHeight: 1.75, marginBottom: 12 }}>
            {t('whatIsItP1')}
          </p>
          <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 14, color: '#2C2018', lineHeight: 1.75 }}>
            {t('whatIsItP2')}
          </p>
        </div>

        {/* How it works */}
        <div style={{
          background: '#FDFAF5', border: '1px solid #EDE4D4', borderRadius: 16,
          padding: '28px 32px', marginBottom: 16,
        }}>
          <h2 style={{
            fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 500,
            color: '#2C2018', marginBottom: 20,
          }}>{t('howItWorks')}</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {[
              {
                icon: <Zap style={{ width: 18, height: 18, color: '#7A5F3A' }} />,
                title: t('step1Title'),
                desc: t('step1Desc'),
              },
              {
                icon: <Link2 style={{ width: 18, height: 18, color: '#567348' }} />,
                title: t('step2Title'),
                desc: t('step2Desc'),
              },
              {
                icon: <Dumbbell style={{ width: 18, height: 18, color: '#7A5F3A' }} />,
                title: t('step3Title'),
                desc: t('step3Desc'),
              },
            ].map(({ icon, title, desc }) => (
              <div key={title} style={{ display: 'flex', gap: 16 }}>
                <div style={{
                  width: 36, height: 36, borderRadius: 10,
                  background: '#F3EDE3', border: '1px solid #DDD0BA',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>{icon}</div>
                <div>
                  <h3 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 14, fontWeight: 600, color: '#2C2018', marginBottom: 4 }}>{title}</h3>
                  <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 13, color: '#7A5F3A', lineHeight: 1.65 }}>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Exercise library */}
        <div style={{
          background: '#FDFAF5', border: '1px solid #EDE4D4', borderRadius: 16,
          padding: '28px 32px', marginBottom: 16,
        }}>
          <h2 style={{
            fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 500,
            color: '#2C2018', marginBottom: 14,
          }}>{t('exerciseLibrary')}</h2>
          <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 14, color: '#2C2018', lineHeight: 1.75, marginBottom: 14 }}>
            {t('exerciseLibraryDesc')}
          </p>
          <a href={lp('/library')} style={{
            fontFamily: "'Outfit', sans-serif", fontSize: 13, color: '#7A5F3A',
            fontWeight: 500, textDecoration: 'none',
          }}>{t('exerciseLibraryLink')}</a>
        </div>

        {/* For developers */}
        <div style={{
          background: '#FDFAF5', border: '1px solid #EDE4D4', borderRadius: 16,
          padding: '28px 32px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <Code2 style={{ width: 18, height: 18, color: '#7D6340' }} />
            <h2 style={{
              fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 500, color: '#2C2018',
            }}>{t('forDevelopers')}</h2>
          </div>
          <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 14, color: '#2C2018', lineHeight: 1.75, marginBottom: 14 }}>
            {t('forDevelopersDesc')}{' '}
            <code style={{
              fontFamily: 'monospace', fontSize: 12,
              background: '#F3EDE3', border: '1px solid #DDD0BA',
              borderRadius: 4, padding: '1px 6px', color: '#2C2018',
            }}>/api/get-plan-id</code>{' '}
            {t('forDevelopersDesc2')}
          </p>
          <a href="/compile" style={{
            fontFamily: "'Outfit', sans-serif", fontSize: 13, color: '#7A5F3A',
            fontWeight: 500, textDecoration: 'none',
          }}>{t('compilerLink')}</a>
        </div>
      </main>

      <Footer />
    </div>
  );
}
