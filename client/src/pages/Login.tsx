/**
 * Login — simple sign-in page, Morning Linen styled.
 * Redirects to / on success.
 */
import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/contexts/AuthContext';
import { useLocation } from 'wouter';
import { useLocalePath } from '@/contexts/LangContext';
import SiteLogo from '@/components/SiteLogo';

const CSS = `
  .login-page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #F9F5EE;
    padding: 24px;
  }
  .login-card {
    width: 100%;
    max-width: 380px;
    background: #FDFAF5;
    border: 1px solid #DDD0BA;
    border-radius: 16px;
    padding: 40px 32px;
    box-shadow: 0 8px 32px rgba(44,32,24,0.08);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 28px;
  }
  .login-title {
    font-family: 'Cormorant Garamond', serif;
    font-size: 24px;
    font-weight: 500;
    color: #2C2018;
    margin: 0;
  }
  .login-form {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .login-field {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .login-label {
    font-family: 'Outfit', sans-serif;
    font-size: 13px;
    font-weight: 500;
    color: #7D6340;
    letter-spacing: 0.03em;
  }
  .login-input {
    padding: 10px 14px;
    border: 1px solid #DDD0BA;
    border-radius: 10px;
    font-family: 'Outfit', sans-serif;
    font-size: 14px;
    color: #2C2018;
    background: #F9F5EE;
    outline: none;
    transition: border-color 0.15s;
  }
  .login-input:focus {
    border-color: #8B6F47;
  }
  .login-submit {
    margin-top: 4px;
    padding: 12px;
    border: none;
    border-radius: 10px;
    background: #2C2018;
    color: #F9F5EE;
    font-family: 'Outfit', sans-serif;
    font-size: 14px;
    font-weight: 500;
    letter-spacing: 0.05em;
    cursor: pointer;
    transition: opacity 0.15s;
  }
  .login-submit:hover {
    opacity: 0.9;
  }
  .login-submit:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .login-error {
    color: #B54040;
    font-size: 13px;
    font-family: 'Outfit', sans-serif;
    text-align: center;
    margin: 0;
  }
`;

export default function Login() {
  const { t } = useTranslation('auth');
  const { login, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const lp = useLocalePath();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // If already authenticated, redirect
  if (isAuthenticated) {
    navigate('/');
    return null;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(email, password);
    if (result.ok) {
      navigate('/');
    } else if (result.error === 'rate_limited') {
      setError(t('errorRateLimited'));
    } else {
      setError(t('error'));
    }
    setLoading(false);
  };

  return (
    <>
      <style>{CSS}</style>
      <div className="login-page">
        <div className="login-card">
          <SiteLogo />
          <h1 className="login-title">{t('title')}</h1>
          <form className="login-form" onSubmit={handleSubmit}>
            <div className="login-field">
              <label className="login-label" htmlFor="login-email">{t('email')}</label>
              <input
                id="login-email"
                className="login-input"
                type="email"
                autoComplete="email"
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="login-field">
              <label className="login-label" htmlFor="login-password">{t('password')}</label>
              <input
                id="login-password"
                className="login-input"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {error && <p className="login-error">{error}</p>}
            <button
              type="submit"
              className="login-submit"
              disabled={loading || !email.trim() || !password}
            >
              {loading ? t('loggingIn') : t('submit')}
            </button>
          </form>
          <a href={lp('/signup')} style={{
            fontFamily: "'Outfit', sans-serif",
            fontSize: 14,
            color: '#8B6F47',
            textDecoration: 'underline',
            textUnderlineOffset: 3,
          }}>
            {t('loginSignupLink')}
          </a>
        </div>
      </div>
    </>
  );
}
