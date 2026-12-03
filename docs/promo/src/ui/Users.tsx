import React from 'react';
import { M } from '../theme';
import { gb, pct, SLICES, TOTAL_GB, USED_GB } from '../data';
import { Card, HeaderButton, SectionTitle, T } from './Mac';

export const USERS_W = 380;
export const USERS_H = 340;
/** Donut centre and radius, for the pointer of a scene */
export const DONUT = { cx: 190, cy: 166, r: 90, thick: 34 };

/** Point on the donut's middle ring at `deg` (0 at the top, clockwise). */
export const ringPoint = (deg: number, r = DONUT.r) => {
  const a = (deg * Math.PI) / 180;
  return { x: DONUT.cx + r * Math.sin(a), y: DONUT.cy - r * Math.cos(a) };
};

/** Start and end angle of each slice. */
export const sliceAngles = () => {
  let a = 0;
  return SLICES.map((s) => {
    const d = (s.gb / TOTAL_GB) * 360;
    const out = { ...s, a0: a, a1: a + d, mid: a + d / 2 };
    a += d;
    return out;
  });
};

const arc = (a0: number, a1: number, r: number) => {
  const p0 = ringPoint(a0, r);
  const p1 = ringPoint(a1, r);
  return `M ${p0.x} ${p0.y} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${p1.x} ${p1.y}`;
};

/**
 * Top Users: the donut of used RAM by user, plus free memory.
 * `sweep` draws it in, `focus` is the hovered or selected user and `focusP` how far
 * the others have dimmed, `filtered` how far the filter (Clear Filter, the footer) is in.
 */
export const UsersSection: React.FC<{ sweep: number; focus?: string; focusP?: number; filtered?: number; pressed?: number }> = ({ sweep, focus, focusP = 0, filtered = 0, pressed = 0 }) => {
  const slices = sliceAngles();
  const f = slices.find((s) => s.name === focus);
  const showFocus = f && focusP > 0.5;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: USERS_W, height: USERS_H }}>
      <SectionTitle>Top Users</SectionTitle>
      <HeaderButton label="Clear Filter" x={380 - 8 - 96} y={5} w={96} opacity={filtered} pressed={pressed} />
      <Card y={40} h={292} />
      <svg width={USERS_W} height={USERS_H} style={{ position: 'absolute', left: 0, top: 0 }}>
        {slices.map((s) => {
          const end = Math.min(s.a1, sweep * 360);
          if (end <= s.a0 + 0.5) return null;
          const on = s.name === focus;
          // The focused slice steps out from the centre; the others dim
          const off = on ? 5 * focusP : 0;
          const a = (s.mid * Math.PI) / 180;
          return (
            <path
              key={s.name}
              d={arc(s.a0 + 0.9, end - 0.9, DONUT.r)}
              stroke={s.color}
              strokeWidth={DONUT.thick}
              fill="none"
              opacity={on ? 1 : 1 - 0.55 * focusP}
              transform={`translate(${off * Math.sin(a)} ${-off * Math.cos(a)})`}
            />
          );
        })}
      </svg>
      {/* Centre label */}
      <div
        style={{
          position: 'absolute',
          left: DONUT.cx - 48,
          top: DONUT.cy - 30,
          width: 96,
          height: 60,
          borderRadius: 10,
          background: 'rgba(0,0,0,0.22)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          opacity: Math.min(1, sweep * 1.6),
        }}
      >
        <div style={{ fontSize: 12.5, color: M.text2, fontWeight: 600 }}>{showFocus ? f.name : 'Used RAM'}</div>
        <div style={{ fontSize: 15, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{showFocus ? pct(f.gb) : `${Math.round(Math.min(1, sweep) * (USED_GB / TOTAL_GB) * 100)}%`}</div>
      </div>
      <T x={24} y={312} style={{ fontSize: 14, fontWeight: 600 }}>
        {filtered > 0.5 && f ? f.name : 'All Users'}
      </T>
      <T x={356} y={312} right style={{ color: M.text2 }}>
        {filtered > 0.5 && f ? `${gb(f.gb)} / Used ${gb(USED_GB)}` : `Used ${gb(USED_GB)} / ${gb(TOTAL_GB)}`}
      </T>
    </div>
  );
};
