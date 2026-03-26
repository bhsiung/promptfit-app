/**
 * Footer — Global footer for all public pages
 * Design: Morning Linen
 */

import { useLocation } from 'wouter';

export default function Footer() {
  const [location] = useLocation();
  const year = new Date().getFullYear();

  return (
    <footer style={{ borderTop: '1px solid #DDD0BA', background: '#F3EDE3' }}>
      <div style={{
        maxWidth: 1100, margin: '0 auto', padding: '20px 40px',
        display: 'flex', flexDirection: 'row', alignItems: 'center',
        justifyContent: 'space-between', gap: 12, flexWrap: 'wrap',
      }}>
        <p style={{
          fontFamily: "'Outfit', sans-serif", fontSize: 12,
          color: '#7D6340', fontWeight: 300,
        }}>
          © {year} PromptFit. All rights reserved.
        </p>
        <nav style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          {[['About', '/about'], ['Privacy', '/privacy'], ['Terms', '/terms']].map(([label, href]) => (
            <a
              key={href}
              href={href}
              aria-current={location === href ? 'page' : undefined}
              style={{
                fontFamily: "'Outfit', sans-serif", fontSize: 12,
                color: '#7D6340', textDecoration: 'none',
                transition: 'color .2s',
              }}
              onMouseEnter={e => (e.currentTarget.style.color = '#2C2018')}
              onMouseLeave={e => (e.currentTarget.style.color = '#7D6340')}
            >
              {label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
