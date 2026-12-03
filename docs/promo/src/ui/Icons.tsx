import React from 'react';
import { FONT } from '../theme';
import type { Glyph } from '../data';

// Every symbol is drawn as SVG, so no glyph falls back to a system font.

/** The menu bar's memory chip. */
export const ChipIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.9} strokeLinecap="round">
    <rect x="5" y="5" width="14" height="14" rx="2.6" />
    <rect x="9" y="9" width="6" height="6" rx="1" fill={color} stroke="none" />
    {[9, 12, 15].map((p) => (
      <g key={p}>
        <line x1={p} y1="1.8" x2={p} y2="5" />
        <line x1={p} y1="19" x2={p} y2="22.2" />
        <line x1="1.8" y1={p} x2="5" y2={p} />
        <line x1="19" y1={p} x2="22.2" y2={p} />
      </g>
    ))}
  </svg>
);

export const PulseIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 12h4l2.5-6 4 13 3-9 1.7 2H22" />
  </svg>
);

export const GearIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => {
  const teeth = 8;
  const pts: string[] = [];
  for (let i = 0; i < teeth * 4; i++) {
    const a = (i / (teeth * 4)) * Math.PI * 2;
    const r = i % 4 < 2 ? 10 : 7.6;
    pts.push(`${12 + r * Math.cos(a)},${12 + r * Math.sin(a)}`);
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.6} strokeLinejoin="round">
      <polygon points={pts.join(' ')} />
      <circle cx="12" cy="12" r="3.2" />
    </svg>
  );
};

export const Chevron: React.FC<{ size: number; color: string; up?: boolean }> = ({ size, color, up }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d={up ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6'} />
  </svg>
);

/** The up and down arrows of a pop-up button. */
export const Stepper: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 9.5l4-4 4 4M8 14.5l4 4 4-4" />
  </svg>
);

export const Check: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12.5l4.5 4.5L19 7" />
  </svg>
);

export const TrendUp: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 17l6-6 4 4 8-8M15 7h6v6" />
  </svg>
);

/** The Return key symbol. */
export const ReturnKey: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 5v7a3 3 0 0 1-3 3H6M10 11l-4 4 4 4" />
  </svg>
);

const GLYPHS: Record<Exclude<Glyph, 'doc' | 'music' | 'mail'>, { bg: string; ch: string }> = {
  safari: { bg: 'linear-gradient(160deg,#6cc8ff,#1f6fe0)', ch: 'S' },
  xcode: { bg: 'linear-gradient(160deg,#5fa8ff,#2a4fd0)', ch: 'X' },
  code: { bg: 'linear-gradient(160deg,#41a6f5,#1c64b8)', ch: '{}' },
  slack: { bg: 'linear-gradient(160deg,#7b3c86,#4a154b)', ch: '#' },
  docker: { bg: 'linear-gradient(160deg,#3aa7f5,#1d74c9)', ch: 'D' },
};

/**
 * A stand-in app icon: a rounded square with a letter. Not the apps' real icons,
 * so the video never copies anyone's artwork.
 */
export const AppGlyph: React.FC<{ glyph: Glyph; size: number }> = ({ glyph, size }) => {
  const box: React.CSSProperties = { width: size, height: size, borderRadius: size * 0.24, flex: 'none', display: 'grid', placeItems: 'center', overflow: 'hidden' };
  if (glyph === 'doc') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none' }}>
        <path d="M6 2.5h8l5 5v14H6z" fill="#f4f4f2" />
        <path d="M14 2.5v5h5" fill="#d0d0cc" />
      </svg>
    );
  }
  if (glyph === 'mail') {
    return (
      <div style={{ ...box, background: 'linear-gradient(160deg,#6cc0ff,#2a78ee)' }}>
        <svg width={size * 0.7} height={size * 0.7} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2} strokeLinejoin="round">
          <rect x="3" y="6" width="18" height="12" rx="1.5" fill="#fff" stroke="none" />
          <path d="M3.5 6.8l8.5 6.4 8.5-6.4" stroke="#2a78ee" />
        </svg>
      </div>
    );
  }
  if (glyph === 'music') {
    return (
      <div style={{ ...box, background: 'linear-gradient(160deg,#ff6a7d,#f0304e)' }}>
        <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 24 24" fill="#fff">
          <path d="M9 17.5V6l11-2.5v11" stroke="#fff" strokeWidth={2} fill="none" />
          <circle cx="6.5" cy="17.5" r="2.8" />
          <circle cx="17.5" cy="14.5" r="2.8" />
        </svg>
      </div>
    );
  }
  const g = GLYPHS[glyph];
  return (
    <div style={{ ...box, background: g.bg, color: '#fff', fontFamily: FONT, fontWeight: 800, fontSize: size * (g.ch.length > 1 ? 0.42 : 0.56), letterSpacing: '-0.04em' }}>{g.ch}</div>
  );
};
