import React from 'react';

// Logo mengikuti warna tema lewat variabel CSS (--a1, --a2, --a3).
export default function Logo({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Logo CatchUp English">
      <rect x="2" y="2" width="60" height="60" rx="18" fill="var(--a1)" />
      <rect x="2" y="2" width="60" height="60" rx="18" fill="none" stroke="var(--a2)" strokeWidth="3" opacity="0.7" />
      <path d="M17 43 L32 18 L47 43" fill="none" stroke="var(--on1)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="32" cy="47" r="4.5" fill="var(--a3)" />
    </svg>
  );
}
