import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { C, FONT, M } from '../theme';
import { useStage, type Box } from '../stage';
import { Panel } from './Mac';

export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const ease = Easing.bezier(0.33, 0, 0.15, 1);

/** 0..1 over [a, b], eased. */
export const prog = (frame: number, a: number, b: number) => interpolate(frame, [a, b], [0, 1], { ...clamp, easing: ease });
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Scales a drawing made at w x h to fit the box (at most `max` times), centred, or at its top with `top`. */
export const Fit: React.FC<{ box: Box; w: number; h: number; max?: number; top?: boolean; children: React.ReactNode }> = ({ box, w, h, max = Infinity, top, children }) => {
  const s = Math.min(box.w / w, box.h / h, max);
  return (
    <div style={{ position: 'absolute', left: box.x + (box.w - w * s) / 2, top: box.y + (top ? 0 : (box.h - h * s) / 2), width: w, height: h, transform: `scale(${s})`, transformOrigin: '0 0' }}>
      {children}
    </div>
  );
};

/** Words that rise in one after another from `at`. */
export const Words: React.FC<{ text: string; at: number; step?: number }> = ({ text, at, step = 2 }) => {
  const frame = useCurrentFrame();
  return (
    <>
      {text.split(' ').map((w, i) => {
        const p = prog(frame, at + i * step, at + i * step + 12);
        return (
          <span key={i} style={{ display: 'inline-block', whiteSpace: 'pre', opacity: p, transform: `translateY(${(1 - p) * 0.35}em)`, filter: `blur(${(1 - p) * 6}px)` }}>
            {w}
            {i < text.split(' ').length - 1 ? ' ' : ''}
          </span>
        );
      })}
    </>
  );
};

export const Tag: React.FC<{ children: React.ReactNode; size: number; color?: string }> = ({ children, size, color = C.text2 }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: size * 0.45, padding: `${size * 0.32}px ${size * 0.8}px`, borderRadius: 999, background: C.surface2, boxShadow: `inset 0 0 0 1px ${C.border}`, color, fontSize: size, fontWeight: 600 }}>
    <span style={{ width: size * 0.42, height: size * 0.42, borderRadius: 99, background: C.accent }} />
    {children}
  </span>
);

/** The desktop behind everything: near black with two slow, soft glows. */
export const Backdrop: React.FC<{ frame: number }> = ({ frame }) => {
  const S = useStage();
  const t = frame / 30;
  const gx = 22 + Math.sin(t * 0.25) * 6;
  const gy = 78 + Math.cos(t * 0.2) * 5;
  return (
    <AbsoluteFill
      style={{
        background: [
          `radial-gradient(ellipse ${S.W * 0.55}px ${S.H * 0.5}px at ${gx}% ${gy}%, rgba(63,181,121,0.13), transparent 70%)`,
          `radial-gradient(ellipse ${S.W * 0.5}px ${S.H * 0.45}px at ${84 - gx * 0.3}% ${18 + gy * 0.05}%, rgba(77,124,254,0.10), transparent 70%)`,
          C.bg,
        ].join(','),
      }}
    />
  );
};

/**
 * A feature scene: tag, title and line on one side, the drawing (w x h points) on the
 * other, or above it in the tall and square frames. Fades in and out on its own.
 */
export const Feature: React.FC<{
  frames: number;
  tag: string;
  title: string;
  sub: string;
  w: number;
  h: number;
  max?: number;
  /** The popover glass behind the drawing, at its top left; false when the drawing has its own */
  panel?: { w: number; h: number } | false;
  children: React.ReactNode;
}> = ({ frames, tag, title, sub, w, h, max = 2.3, panel = { w, h }, children }) => {
  const frame = useCurrentFrame();
  const S = useStage();
  const k = S.k;
  const out = prog(frame, frames - 12, frames - 1);
  const vin = prog(frame, 2, 20);
  const v = S.visual;
  return (
    <AbsoluteFill style={{ opacity: 1 - out, fontFamily: FONT }}>
      <div
        style={{
          position: 'absolute',
          left: S.text.x,
          top: S.text.y,
          width: S.text.w,
          height: S.text.h,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: S.format === 'wide' ? 'center' : 'flex-start',
          transform: `translateY(${-out * 20}px)`,
        }}
      >
        <div style={{ marginBottom: 24 * k, opacity: prog(frame, 3, 13) }}>
          <Tag size={22 * k}>{tag}</Tag>
        </div>
        <div style={{ color: C.text, fontSize: 68 * k, fontWeight: 760, letterSpacing: '-0.035em', lineHeight: 1.06 }}>
          <Words text={title} at={7} />
        </div>
        <div style={{ marginTop: 22 * k, color: C.text2, fontSize: 31 * k, lineHeight: 1.38, maxWidth: S.format === 'wide' ? 600 : 860 }}>
          <Words text={sub} at={18} step={1} />
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: vin,
          transform: `translateY(${(1 - vin) * 40}px) scale(${0.96 + 0.04 * vin})`,
          transformOrigin: `${v.x + v.w / 2}px ${v.y + v.h / 2}px`,
        }}
      >
        <Fit box={v} w={w} h={h} max={max} top={S.top}>
          <div style={{ position: 'absolute', inset: 0, color: M.text }}>
            {panel ? <Panel w={panel.w} h={panel.h} /> : null}
            {children}
          </div>
        </Fit>
      </div>
    </AbsoluteFill>
  );
};
