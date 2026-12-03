import React from 'react';
import { C, M } from '../theme';
import { bobAt, gb, HIST_N, TOTAL_GB, usedAt, USED_GB, WARN_GB } from '../data';
import { prog } from './Kit';
import { Card, HeaderButton, SectionTitle, T } from './Mac';
import { TrendUp } from './Icons';

export const HISTORY_W = 380;
export const HISTORY_H = 330;
/** The Line / Heatmap button, for the pointer of a scene */
export const HISTORY_BUTTON = { x: 380 - 8 - 84, y: 5, w: 84 };

const X0 = 54;
const X1 = 356;
const YT = 84;
const YB = 222;
const px = (i: number) => X0 + (i / (HIST_N - 1)) * (X1 - X0);
const py = (v: number) => YB - (v / TOTAL_GB) * (YB - YT);

const line = (f: (i: number) => number) => Array.from({ length: HIST_N }, (_, i) => `${i ? 'L' : 'M'} ${px(i).toFixed(1)} ${py(f(i)).toFixed(1)}`).join(' ');
/** Where used RAM first reaches the warning level, as a fraction of the width. */
const warnAt = (() => {
  const i = Array.from({ length: HIST_N }, (_, j) => j).find((j) => usedAt(j) >= WARN_GB) ?? HIST_N - 1;
  return i / (HIST_N - 1);
})();

const COLS = 20;
const ROWS = 7;
const CELL = 13;
const GAP = 4;
const HEAT_N = 90;
const GREENS = ['#2c5a39', '#377546', '#429352', '#4fb563'];
const heatColor = (v: number) => (v >= 14.4 ? C.crit : v >= WARN_GB ? C.warn : GREENS[Math.min(3, Math.floor(((v - 5) / (WARN_GB - 5)) * 4))]);

/**
 * History: used RAM as a line colored by pressure (`draw` reveals it), the selected
 * user's dashed line and the growth hint, or the same samples as a heatmap (`mode` 1,
 * cells filling in from `heatF`, frames since the switch).
 */
export const HistorySection: React.FC<{ draw: number; bob?: number; hint?: number; mode?: number; heatF?: number; pressed?: number }> = ({ draw, bob = 0, hint = 0, mode = 0, heatF = 0, pressed = 0 }) => {
  const area = `${line(usedAt)} L ${X1} ${YB} L ${X0} ${YB} Z`;
  const empty = COLS * ROWS - HEAT_N;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: HISTORY_W, height: HISTORY_H }}>
      <SectionTitle>History ({mode > 0.5 ? HEAT_N : HIST_N})</SectionTitle>
      <HeaderButton label={mode > 0.5 ? 'Line' : 'Heatmap'} {...HISTORY_BUTTON} pressed={pressed} />
      <Card y={40} h={282} />
      <T x={22} y={60} style={{ fontWeight: 500 }}>
        Sampling
      </T>
      <T x={358} y={60} right style={{ fontWeight: 500 }}>
        Active (3s, processes 5s)
      </T>

      {/* Line chart */}
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - mode }}>
        {[0, 4, 8, 12, 16].map((v) => (
          <T key={v} x={X0 - 6} y={py(v)} right style={{ fontSize: 11, color: M.text2 }}>
            {v} GB
          </T>
        ))}
        {['9:38:00', '9:39:30', '9:41:00'].map((t, i) => (
          <T key={t} x={X0 + 16 + i * 118} y={236} style={{ fontSize: 11, color: M.text2 }}>
            {t}
          </T>
        ))}
        <svg width={HISTORY_W} height={HISTORY_H} style={{ position: 'absolute', left: 0, top: 0 }}>
          <defs>
            <linearGradient id="hp" x1={X0} x2={X1} y1="0" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset={warnAt} stopColor={C.green} />
              <stop offset={warnAt} stopColor={C.warn} />
            </linearGradient>
            <linearGradient id="hf" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity={0.3} />
              <stop offset="1" stopColor="#fff" stopOpacity={0.02} />
            </linearGradient>
            <mask id="hm">
              <path d={area} fill="url(#hf)" />
            </mask>
            <clipPath id="hc">
              <rect x={X0 - 2} y={0} width={(X1 - X0 + 4) * draw} height={HISTORY_H} />
            </clipPath>
          </defs>
          {[0, 4, 8, 12, 16].map((v) => (
            <line key={v} x1={X0} x2={X1} y1={py(v)} y2={py(v)} stroke="rgba(255,255,255,0.08)" strokeDasharray="2 3" />
          ))}
          <g clipPath="url(#hc)">
            <rect x={X0} y={YT} width={X1 - X0} height={YB - YT} fill="url(#hp)" mask="url(#hm)" />
            <path d={line(() => 2.31)} stroke={C.gray} strokeWidth={1.4} fill="none" opacity={0.8} />
            <path d={line(usedAt)} stroke="url(#hp)" strokeWidth={2.2} fill="none" strokeLinejoin="round" />
            <path d={line(bobAt)} stroke={C.purple} strokeWidth={2} strokeDasharray="5 4" fill="none" opacity={bob} />
          </g>
        </svg>
      </div>

      {/* Heatmap: one cell per sample, oldest top left, column by column */}
      <div style={{ position: 'absolute', inset: 0, opacity: mode }}>
        {Array.from({ length: COLS * ROWS }, (_, c) => {
          const col = Math.floor(c / ROWS);
          const row = c % ROWS;
          const s = c - empty;
          const p = prog(heatF, s * 0.4, s * 0.4 + 8);
          const v = s >= 0 ? usedAt((s / (HEAT_N - 1)) * (HIST_N - 1)) : 0;
          return (
            <div
              key={c}
              style={{
                position: 'absolute',
                left: 22 + col * (CELL + GAP),
                top: 82 + row * (CELL + GAP),
                width: CELL,
                height: CELL,
                borderRadius: 3,
                background: s >= 0 ? heatColor(v) : 'rgba(255,255,255,0.07)',
                opacity: s >= 0 ? p : 1,
                transform: `scale(${s >= 0 ? 0.5 + 0.5 * p : 1})`,
              }}
            />
          );
        })}
        <T x={22} y={222} style={{ fontSize: 12, color: M.text2 }}>
          Less
        </T>
        {[...GREENS, C.warn, C.crit].map((c, i) => (
          <div key={c} style={{ position: 'absolute', left: 54 + i * 17, top: 215, width: 13, height: 13, borderRadius: 3, background: c }} />
        ))}
        <T x={160} y={222} style={{ fontSize: 12, color: M.text2 }}>
          More
        </T>
      </div>

      {/* Legend */}
      {[
        { x: 22, color: C.warn, label: `Used ${gb(USED_GB)}` },
        { x: 140, color: C.gray, label: 'Swap 2.31 GB' },
        { x: 248, color: C.warn, label: 'Pressure Warning' },
      ].map((l) => (
        <React.Fragment key={l.label}>
          <div style={{ position: 'absolute', left: l.x, top: 260, width: 11, height: 11, borderRadius: 3, background: l.color }} />
          <T x={l.x + 16} y={266} style={{ fontSize: 12, color: M.text2 }}>
            {l.label}
          </T>
        </React.Fragment>
      ))}
      <div style={{ position: 'absolute', left: 22, top: 284, display: 'flex', alignItems: 'center', gap: 7, fontSize: 12.5, color: M.text, opacity: hint, transform: `translateY(${(1 - hint) * 6}px)` }}>
        <TrendUp size={15} color={C.purple} />
        bob grew by 1.20 GB over the last 12 samples
      </div>
    </div>
  );
};
