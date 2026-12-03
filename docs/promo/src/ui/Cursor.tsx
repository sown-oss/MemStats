import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease, prog } from './Kit';

/** [frame, x, y]: where the pointer is at that frame, in the parent's units. */
export type Key = [number, number, number];

const at = (path: Key[], frame: number) => {
  const frames = path.map((p) => p[0]);
  const o = { ...clamp, easing: ease };
  // One eased move per pair of keys, so the pointer rests on each key
  for (let i = 0; i < path.length - 1; i++) {
    const [f0, x0, y0] = path[i];
    const [f1, x1, y1] = path[i + 1];
    if (frame <= f1) return { x: interpolate(frame, [f0, f1], [x0, x1], o), y: interpolate(frame, [f0, f1], [y0, y1], o) };
  }
  return { x: path[path.length - 1][1], y: path[path.length - 1][2], frames };
};

/**
 * A macOS-style arrow pointer that follows `path`, shows from its first key and hides
 * at `hideAt`. Each frame in `clicks` presses it and leaves a ring.
 */
export const Cursor: React.FC<{ path: Key[]; clicks?: number[]; size?: number; hideAt?: number }> = ({ path, clicks = [], size = 18, hideAt = Infinity }) => {
  const frame = useCurrentFrame();
  const { x, y } = at(path, frame);
  const opacity = prog(frame, path[0][0] - 6, path[0][0]) * (Number.isFinite(hideAt) ? 1 - prog(frame, hideAt, hideAt + 8) : 1);
  if (opacity <= 0) return null;
  const press = clicks.reduce((m, c) => Math.max(m, interpolate(frame, [c - 3, c, c + 4], [0, 1, 0], clamp)), 0);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', opacity }}>
      {clicks.map((c) => {
        const p = interpolate(frame, [c, c + 14], [0, 1], clamp);
        if (frame < c || p >= 1) return null;
        const r = size * (0.4 + 1.2 * p);
        return <div key={c} style={{ position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: 999, border: `${size * 0.1}px solid rgba(255,255,255,${0.7 * (1 - p)})` }} />;
      })}
      <svg
        width={size}
        height={size * 1.5}
        viewBox="0 0 14 21"
        style={{ position: 'absolute', left: x - size * 0.06, top: y - size * 0.04, transform: `scale(${1 - 0.14 * press})`, transformOrigin: '0 0', filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.5))' }}
      >
        <path d="M1 1 L1 16.5 L4.8 12.9 L7.6 19.2 L10.3 18 L7.6 11.9 L12.8 11.9 Z" fill="#111" stroke="#fff" strokeWidth={1.3} strokeLinejoin="round" />
      </svg>
    </div>
  );
};
