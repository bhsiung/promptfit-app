/**
 * Signup — invite-only placeholder page, Morning Linen styled.
 */
import { useTranslation } from 'react-i18next';
import { useLocalePath } from '@/contexts/LangContext';
import SiteLogo from '@/components/SiteLogo';
import { Lock } from 'lucide-react';

const CSS = `
  .signup-page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #F9F5EE;
    padding: 24px;
  }
  .signup-card {
    width: 100%;
    max-width: 420px;
    background: #FDFAF5;
    border: 1px solid #DDD0BA;
    border-radius: 16px;
    padding: 48px 32px;
    box-shadow: 0 8px 32px rgba(44,32,24,0.08);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 24px;
    text-align: center;
  }
  .signup-title {
    font-family: 'Cormorant Garamond', serif;
    font-size: 28px;
    font-weight: 500;
    color: #2C2018;
    margin: 0;
  }
  .signup-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 16px;
    border-radius: 99px;
    background: rgba(139,111,71,0.1);
    color: #8B6F47;
    font-family: 'Outfit', sans-serif;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .signup-desc {
    font-family: 'Outfit', sans-serif;
    font-size: 15px;
    color: #7A5F3A;
    line-height: 1.7;
    margin: 0;
    max-width: 340px;
  }
  .signup-login-link {
    font-family: 'Outfit', sans-serif;
    font-size: 14px;
    color: #8B6F47;
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .signup-login-link:hover {
    color: #2C2018;
  }
`;

export default function Signup() {
  const { t } = useTranslation('auth');
  const lp = useLocalePath();

  return (
    <>
      <style>{CSS}</style>
      <div className="signup-page">
        <div className="signup-card">
          <SiteLogo />
          <h1 className="signup-title">{t('signupTitle')}</h1>
          <div className="signup-badge">
            <Lock style={{ width: 12, height: 12 }} />
            {t('signupBadge')}
          </div>
          <p className="signup-desc">{t('signupDesc')}</p>
          <a href={lp('/login')} className="signup-login-link">
            {t('signupLoginLink')}
          </a>
        </div>
      </div>
    </>
  );
}
