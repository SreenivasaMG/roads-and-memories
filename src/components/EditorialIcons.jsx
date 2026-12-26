import React from 'react';

/**
 * Minimal functional UI icons (<= 24px) ONLY.
 * No decorative illustrations belong here.
 */

export function OpenBookMark({ className = '' }) {
  return (
    <svg
      className={className}
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14 6.5V22" />
      <path d="M14 6.5C11.5 5 7.5 4.8 4 5.5V20.5C7.5 19.8 11.5 20.2 14 22" />
      <path d="M14 6.5C16.5 5 20.5 4.8 24 5.5V20.5C20.5 19.8 16.5 20.2 14 22" />
    </svg>
  );
}

export function ClocktowerIcon({ lit = false }) {
  const stroke = lit ? '#EFE8DA' : '#1B3B2F';
  const handStroke = lit ? '#121A17' : '#1B3B2F';
  return (
    <svg
      className={`clocktower-icon ${lit ? 'is-lit' : ''}`}
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      {/* Top finial & spire lantern */}
      <line x1="12" y1="1.6" x2="12" y2="3.2" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" />
      <circle
        cx="12"
        cy="4.2"
        r="1.15"
        fill={lit ? '#F0B454' : 'none'}
        stroke={lit ? '#F0B454' : stroke}
        strokeWidth="1.15"
      />
      {/* Sloped pyramid roof & belfry */}
      <path
        d="M8.8 9L12 5.2L15.2 9"
        stroke={stroke}
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Clock stage */}
      <rect
        x="8"
        y="9"
        width="8"
        height="6.4"
        rx="0.9"
        fill={lit ? 'rgba(240, 180, 84, 0.14)' : 'none'}
        stroke={stroke}
        strokeWidth="1.4"
      />
      {/* Clock dial */}
      <circle
        cx="12"
        cy="12.2"
        r="2.05"
        fill={lit ? '#F0B454' : 'none'}
        stroke={lit ? '#F0B454' : stroke}
        strokeWidth="1.1"
      />
      <path
        d="M12 12.2l-0.7-0.7M12 12.2l0.9-0.8"
        stroke={handStroke}
        strokeWidth="0.95"
        strokeLinecap="round"
      />
      {/* Tower shaft & base */}
      <path
        d="M8.9 15.4V21.5M15.1 15.4V21.5M6.8 21.5H17.2"
        stroke={stroke}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MenuIcon({ open = false }) {
  return open ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

export function ArrowRightIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M4 12h15M13 6l6 6-6 6" />
    </svg>
  );
}

export function ExternalIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M14 5h5v5M10 14L19 5M19 14v5H5V5h5" />
    </svg>
  );
}
