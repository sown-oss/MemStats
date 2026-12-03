import React from 'react';
import { FONT, M } from '../theme';

/** The popover's glass panel, or a window: rounded, with a hairline edge and a deep shadow. */
export const Panel: React.FC<{ w: number; h: number; radius?: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({ w, h, radius = 14, children, style }) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      top: 0,
      width: w,
      height: h,
      borderRadius: radius,
      background: M.panel,
      boxShadow: '0 0 0 0.5px rgba(255,255,255,0.14), 0 24px 60px rgba(0,0,0,0.55), 0 6px 16px rgba(0,0,0,0.35)',
      overflow: 'hidden',
      fontFamily: FONT,
      color: M.text,
      ...style,
    }}
  >
    {children}
  </div>
);

/** A small header button such as "Treemap" or "Clear Filter"; `pressed` darkens it. */
export const HeaderButton: React.FC<{ label: string; x: number; y: number; w: number; pressed?: number; opacity?: number }> = ({ label, x, y, w, pressed = 0, opacity = 1 }) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width: w,
      height: 26,
      borderRadius: 7,
      background: `rgba(255,255,255,${0.11 + 0.12 * pressed})`,
      display: 'grid',
      placeItems: 'center',
      fontSize: 13,
      fontWeight: 500,
      opacity,
      transform: `scale(${1 - 0.04 * pressed})`,
    }}
  >
    {label}
  </div>
);

/** Section title on the left of its header row. */
export const SectionTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: 'absolute', left: 16, top: 0, height: 36, display: 'flex', alignItems: 'center', fontSize: 17, fontWeight: 700, letterSpacing: '-0.01em' }}>{children}</div>
);

/** The lighter rounded card a section's content sits on. */
export const Card: React.FC<{ y: number; h: number; children?: React.ReactNode }> = ({ y, h, children }) => (
  <div style={{ position: 'absolute', left: 8, top: y, width: 364, height: h, borderRadius: 12, background: M.card }}>{children}</div>
);

/**
 * Text centred on line `y`, placed by its left edge, or by its right edge with `right`
 * (`pw` is the parent's width, a 380 point section by default).
 */
export const T: React.FC<{ x: number; y: number; right?: boolean; pw?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, right, pw = 380, children, style }) => (
  <div style={{ position: 'absolute', top: y, ...(right ? { right: pw - x } : { left: x }), transform: 'translateY(-50%)', whiteSpace: 'nowrap', fontSize: 13, lineHeight: 1.2, ...style }}>{children}</div>
);
