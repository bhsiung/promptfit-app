/**
 * SiteLogo — shared logo component used across all pages
 * Design: Morning Linen — minimal kettlebell mark + Cormorant/Outfit wordmark
 */

import { Link } from 'wouter';
import { cn } from '@/lib/utils';

interface SiteLogoProps {
  size?: number;
  showWordmark?: boolean;
  className?: string;
}

export default function SiteLogo({ size = 44, showWordmark = true, className }: SiteLogoProps) {
  return (
    <Link href="/">
      <a
        className={cn(
          'flex items-center gap-2 hover:opacity-80 transition-opacity select-none',
          className,
        )}
        aria-label="PromptFit — go to home"
      >
        <img src="/logo.svg" alt="" width={size * 0.5} height={size * 0.44} style={{ display: 'block' }} />
        {showWordmark && (
          <span style={{ display: 'flex', alignItems: 'baseline', gap: 0 }}>
            <span style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: 400, fontSize: 20, color: '#2C2018', lineHeight: 1 }}>Prompt</span>
            <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 300, fontSize: 20, color: '#8B6F47', lineHeight: 1 }}>Fit</span>
          </span>
        )}
      </a>
    </Link>
  );
}
