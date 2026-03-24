/**
 * LogoMark — Minimal line-art kettlebell SVG icon
 * Design: Morning Linen — warm tan stroke, editorial minimal
 */

interface LogoMarkProps {
  size?: number;
  color?: string;
}

export default function LogoMark({ size = 44, color = '#7A5F3A' }: LogoMarkProps) {
  return (
    <svg
      viewBox="0 0 36 44"
      width={size}
      height={size * (44 / 36)}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Ball */}
      <ellipse cx="18" cy="33" rx="13" ry="10" stroke={color} strokeWidth="1.5" />
      {/* Handle arch */}
      <path
        d="M10 23 C10 9 26 9 26 23"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />
      {/* Collar — flat bar connecting handle to ball */}
      <line x1="6" y1="23" x2="30" y2="23" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
