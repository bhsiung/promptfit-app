/**
 * PricingSection — Free vs Pro tier comparison
 */
import { useTranslation } from 'react-i18next';
import { Check, ExternalLink, Sparkles } from 'lucide-react';
import { useLocalePath } from '@/contexts/LangContext';
import { track } from '@/lib/analytics';

const GPT_URL = 'https://chatgpt.com/g/g-69a6a7084d3081919b2a1b8477087141-promptfit';

function TierCard({
  tier,
  highlighted,
}: {
  tier: {
    name: string;
    price: string;
    period: string;
    description: string;
    features: string[];
    cta: string;
    ctaNote: string;
  };
  highlighted?: boolean;
}) {
  const lp = useLocalePath();

  return (
    <div
      style={{
        background: highlighted ? '#2C2018' : '#FDFAF5',
        color: highlighted ? '#F9F5EE' : '#2C2018',
        border: highlighted ? '2px solid #2C2018' : '1px solid #E8DECE',
        borderRadius: 20,
        padding: '40px 32px',
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {highlighted && (
        <div
          style={{
            position: 'absolute',
            top: 16,
            right: 16,
            background: 'rgba(255,255,255,0.15)',
            borderRadius: 99,
            padding: '4px 12px',
            fontSize: 11,
            fontWeight: 600,
            letterSpacing: '0.05em',
            textTransform: 'uppercase',
          }}
        >
          Popular
        </div>
      )}

      {/* Name + Price */}
      <div>
        <p style={{ fontSize: 14, fontWeight: 500, opacity: 0.7, marginBottom: 8 }}>
          {tier.name}
        </p>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
          <span
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontSize: 48,
              fontWeight: 400,
              lineHeight: 1,
            }}
          >
            {tier.price}
          </span>
          <span style={{ fontSize: 14, opacity: 0.6 }}>{tier.period}</span>
        </div>
      </div>

      {/* Description */}
      <p
        style={{
          fontSize: 14,
          lineHeight: 1.6,
          opacity: 0.8,
          fontWeight: 300,
        }}
      >
        {tier.description}
      </p>

      {/* Features */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
        {tier.features.map((f, i) => (
          <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <Check
              style={{
                width: 16,
                height: 16,
                flexShrink: 0,
                marginTop: 2,
                color: highlighted ? '#8BC490' : '#567348',
              }}
            />
            <span style={{ fontSize: 14, lineHeight: 1.5 }}>{f}</span>
          </div>
        ))}
      </div>

      {/* CTA */}
      {highlighted ? (
        <a
          href={lp('/login')}
          onClick={() => track('pricing_pro_click')}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            padding: '14px 28px',
            borderRadius: 12,
            background: '#F9F5EE',
            color: '#2C2018',
            fontWeight: 500,
            fontSize: 15,
            textDecoration: 'none',
            transition: 'all 0.15s',
          }}
        >
          <Sparkles style={{ width: 16, height: 16 }} />
          {tier.cta}
        </a>
      ) : (
        <a
          href={GPT_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track('pricing_free_click')}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            padding: '14px 28px',
            borderRadius: 12,
            background: 'transparent',
            color: '#2C2018',
            border: '1.5px solid #DDD0BA',
            fontWeight: 500,
            fontSize: 15,
            textDecoration: 'none',
            transition: 'all 0.15s',
          }}
        >
          <ExternalLink style={{ width: 16, height: 16 }} />
          {tier.cta}
        </a>
      )}

      <p
        style={{
          fontSize: 12,
          textAlign: 'center',
          opacity: 0.5,
          margin: 0,
        }}
      >
        {tier.ctaNote}
      </p>
    </div>
  );
}

type CompareRow = { feature: string; free: string; pro: string };

function ComparisonTable() {
  const { t } = useTranslation('home');
  const rows = t('pricing.compare.rows', { returnObjects: true }) as CompareRow[];

  return (
    <div
      style={{
        marginTop: 64,
        background: '#FDFAF5',
        border: '1px solid #E8DECE',
        borderRadius: 20,
        overflow: 'hidden',
      }}
    >
      <div style={{ padding: '32px 32px 8px', textAlign: 'center' }}>
        <h3
          style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontSize: 28,
            fontWeight: 400,
            color: '#2C2018',
            margin: '0 0 6px',
          }}
        >
          {t('pricing.compare.heading')}
        </h3>
        <p
          style={{
            fontSize: 14,
            fontWeight: 300,
            color: '#7A5F3A',
            margin: '0 0 24px',
          }}
        >
          {t('pricing.compare.subheading')}
        </p>
      </div>
      <div className="pricing-compare-scroll" style={{ overflowX: 'auto' }}>
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: 14,
            color: '#2C2018',
            minWidth: 480,
          }}
        >
          <thead>
            <tr style={{ background: '#F3EDE3' }}>
              <th
                style={{
                  textAlign: 'left',
                  padding: '14px 24px',
                  fontWeight: 500,
                  fontSize: 12,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: '#7D6340',
                  borderBottom: '1px solid #E8DECE',
                }}
              >
                {t('pricing.compare.featureLabel')}
              </th>
              <th
                style={{
                  textAlign: 'center',
                  padding: '14px 16px',
                  fontWeight: 500,
                  fontSize: 12,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: '#7D6340',
                  borderBottom: '1px solid #E8DECE',
                  width: '22%',
                }}
              >
                {t('pricing.compare.freeLabel')}
              </th>
              <th
                style={{
                  textAlign: 'center',
                  padding: '14px 16px',
                  fontWeight: 500,
                  fontSize: 12,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: '#2C2018',
                  borderBottom: '1px solid #E8DECE',
                  width: '22%',
                  background: 'rgba(44,32,24,0.04)',
                }}
              >
                {t('pricing.compare.proLabel')}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr
                key={i}
                style={{
                  borderBottom:
                    i < rows.length - 1 ? '1px solid #EDE4D4' : 'none',
                }}
              >
                <td
                  style={{
                    padding: '14px 24px',
                    fontWeight: 400,
                    color: '#2C2018',
                    lineHeight: 1.5,
                  }}
                >
                  {row.feature}
                </td>
                <td
                  style={{
                    padding: '14px 16px',
                    textAlign: 'center',
                    color: '#7A5F3A',
                    fontWeight: 300,
                  }}
                >
                  {row.free}
                </td>
                <td
                  style={{
                    padding: '14px 16px',
                    textAlign: 'center',
                    color: '#2C2018',
                    fontWeight: 500,
                    background: 'rgba(44,32,24,0.04)',
                  }}
                >
                  {row.pro}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function PricingSection() {
  const { t } = useTranslation('home');

  const freeTier = {
    name: t('pricing.freeTier.name'),
    price: t('pricing.freeTier.price'),
    period: t('pricing.freeTier.period'),
    description: t('pricing.freeTier.description'),
    features: t('pricing.freeTier.features', { returnObjects: true }) as string[],
    cta: t('pricing.freeTier.cta'),
    ctaNote: t('pricing.freeTier.ctaNote'),
  };

  const proTier = {
    name: t('pricing.proTier.name'),
    price: t('pricing.proTier.price'),
    period: t('pricing.proTier.period'),
    description: t('pricing.proTier.description'),
    features: t('pricing.proTier.features', { returnObjects: true }) as string[],
    cta: t('pricing.proTier.cta'),
    ctaNote: t('pricing.proTier.ctaNote'),
  };

  return (
    <div
      style={{
        padding: '96px 24px',
        background: '#F9F5EE',
        borderTop: '1px solid #DDD0BA',
      }}
    >
      <div style={{ maxWidth: 880, margin: '0 auto' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <p
            style={{
              fontSize: 10,
              letterSpacing: '0.24em',
              color: '#7D6340',
              textTransform: 'uppercase',
              marginBottom: 18,
            }}
          >
            {t('pricing.label')}
          </p>
          <h2
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontSize: 'clamp(32px, 4vw, 48px)',
              fontWeight: 400,
              color: '#2C2018',
              lineHeight: 1.15,
              marginBottom: 12,
            }}
          >
            {t('pricing.heading')}
          </h2>
          <p
            style={{
              fontWeight: 300,
              fontSize: 16,
              color: '#7A5F3A',
              lineHeight: 1.7,
            }}
          >
            {t('pricing.subheading')}
          </p>
        </div>

        {/* Cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 24,
          }}
        >
          <TierCard tier={freeTier} />
          <TierCard tier={proTier} highlighted />
        </div>

        {/* Side-by-side comparison for scan-readers */}
        <ComparisonTable />
      </div>
    </div>
  );
}
