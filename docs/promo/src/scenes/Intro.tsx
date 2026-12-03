import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { C, FONT } from '../theme';
import { useStage } from '../stage';
import { INTRO_CLICK, INTRO_LANDS, ramAt } from '../timeline';
import { clamp, lerp, prog, Words } from '../ui/Kit';
import { Cursor } from '../ui/Cursor';
import { RamItem } from '../ui/MenuBar';

/**
 * The menu bar item, large in the middle, climbs from 41% to 88% and turns orange
 * under "Where did your memory go?". Then it flies up into the menu bar and the
 * pointer clicks it.
 */
export const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const S = useStage();
  const k = S.format === 'wide' ? 1 : S.format === 'tall' ? 0.88 : 0.8;
  const big = 150 * k;
  const small = S.bar * 0.44;
  const cx = S.W / 2;
  const cy = S.H / 2 - 40 * k;

  const inP = prog(frame, 0, 16);
  const fly = prog(frame, 74, INTRO_LANDS);
  const textOut = prog(frame, 70, 82);
  const x = lerp(cx, S.ramX, fly);
  const y = lerp(cy, S.bar / 2, fly);
  const s = lerp(1, small / big, fly);
  // Shakes a little while it climbs past 75%
  const shake = interpolate(frame, [44, 50, 62], [0, 1, 0], clamp) * Math.sin(frame * 2.2) * 5 * k;
  const cur = S.format === 'tall' ? 34 : 28;

  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: cy - big * 1.45, textAlign: 'center', color: C.text2, fontSize: 40 * k, fontWeight: 500, opacity: 1 - textOut }}>
        <Words text="Your Mac feels slow." at={6} />
      </div>
      <div
        style={{
          position: 'absolute',
          left: x,
          top: y,
          transform: `translate(-50%, -50%) translateX(${shake}px) scale(${s * (0.9 + 0.1 * inP)})`,
          opacity: inP * (1 - prog(frame, INTRO_LANDS - 1, INTRO_LANDS + 2)),
          filter: `drop-shadow(0 0 ${40 * (1 - fly)}px rgba(232,145,58,${0.35 * prog(frame, 50, 64) * (1 - fly)}))`,
        }}
      >
        <RamItem ram={ramAt(frame)} size={big} />
      </div>
      <div
        style={{
          position: 'absolute',
          left: S.W * 0.08,
          right: S.W * 0.08,
          top: cy + big * 0.95,
          textAlign: 'center',
          color: C.text,
          fontSize: (S.format === 'wide' ? 84 : 76) * k,
          fontWeight: 780,
          letterSpacing: '-0.035em',
          lineHeight: 1.08,
          opacity: 1 - textOut,
        }}
      >
        <Words text="Where did your memory go?" at={30} step={3} />
      </div>
      <Cursor
        path={[
          [88, cx + 160 * k, S.H * 0.64],
          [103, S.ramX + 8, S.bar / 2 + 4],
        ]}
        clicks={[INTRO_CLICK]}
        size={cur}
      />
    </AbsoluteFill>
  );
};
