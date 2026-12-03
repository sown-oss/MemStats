import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, FONT } from '../theme';
import { useStage } from '../stage';
import { LEN } from '../timeline';
import { prog, Words } from '../ui/Kit';

// The numbers of the site's hero (MemStats 1.3.1, README "Resource Usage")
const STATS = [
  { value: 35, digits: 0, pre: '~', unit: ' MB', label: 'memory' },
  { value: 0.2, digits: 1, pre: '', unit: '%', label: 'CPU' },
  { value: 8, digits: 0, pre: '', unit: '', label: 'languages' },
  { value: 0, digits: 0, pre: '', unit: '', label: 'network requests' },
];

/** Small and quiet: four tiles count up to the app's own footprint. */
export const Light: React.FC = () => {
  const frame = useCurrentFrame();
  const S = useStage();
  const out = prog(frame, LEN.light - 12, LEN.light - 1);
  const wide = S.format === 'wide';
  const k = wide ? 1 : S.format === 'tall' ? 1.1 : 0.84;
  const cols = wide ? 4 : 2;
  const tw = wide ? 400 : S.format === 'tall' ? 430 : 400;
  const th = wide ? 280 : S.format === 'tall' ? 320 : 220;
  const gap = 28;
  const gridW = cols * tw + (cols - 1) * gap;
  const gridH = (STATS.length / cols) * th + (STATS.length / cols - 1) * gap;
  const titleH = 200 * k;
  const top = (S.H - gridH - titleH) / 2 + titleH + (S.format === 'square' ? 10 : 0);
  return (
    <AbsoluteFill style={{ fontFamily: FONT, opacity: 1 - out }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: top - titleH, height: titleH, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
        <div style={{ color: C.text, fontSize: 80 * k, fontWeight: 780, letterSpacing: '-0.035em' }}>
          <Words text="Small and quiet." at={4} step={3} />
        </div>
        <div style={{ marginTop: 12 * k, color: C.text2, fontSize: 30 * k }}>
          <Words text="Memory only. Nothing leaves your Mac." at={14} step={1} />
        </div>
      </div>
      {STATS.map((s, i) => {
        const p = prog(frame, 16 + i * 6, 30 + i * 6);
        const n = prog(frame, 20 + i * 6, 56 + i * 6);
        const x = (S.W - gridW) / 2 + (i % cols) * (tw + gap);
        const y = top + Math.floor(i / cols) * (th + gap);
        return (
          <div
            key={s.label}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: tw,
              height: th,
              borderRadius: 28,
              background: C.surface,
              boxShadow: `inset 0 0 0 1px ${C.border}`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end',
              padding: 32 * k,
              opacity: p,
              transform: `translateY(${(1 - p) * 30}px)`,
            }}
          >
            <div style={{ color: i === 0 ? C.accent : C.text, fontSize: 92 * k, fontWeight: 780, letterSpacing: '-0.04em', fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>
              {s.pre}
              {(s.value * n).toFixed(s.digits)}
              <span style={{ fontSize: 46 * k, letterSpacing: '-0.02em' }}>{s.unit}</span>
            </div>
            <div style={{ marginTop: 12 * k, color: C.text2, fontSize: 26 * k }}>{s.label}</div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 0, right: 0, top: top + gridH + 26 * k, textAlign: 'center', color: C.text3, fontSize: 20 * k, opacity: prog(frame, 50, 62) }}>
        MemStats 1.3.1, popover closed, 30 min average on an M1 MacBook Pro.
      </div>
    </AbsoluteFill>
  );
};
