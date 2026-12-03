import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, FONT } from '../theme';
import { useStage } from '../stage';
import { LEN } from '../timeline';
import { prog, Words } from '../ui/Kit';
import { Cursor } from '../ui/Cursor';
import { Popover, POPOVER_H, POPOVER_W } from '../ui/Popover';

/** The popover drops from the menu bar item, the donut and the history draw in, beside the line of the site. */
export const Open: React.FC = () => {
  const frame = useCurrentFrame();
  const S = useStage();
  const end = LEN.open;
  const out = prog(frame, end - 12, end - 1);
  const op = prog(frame, 0, 12);

  // Popover scale and left edge per frame, its arrow under the item
  const s = S.format === 'wide' ? (S.H - S.bar - 50) / POPOVER_H : S.format === 'tall' ? Math.min((S.W - 120) / POPOVER_W, (S.H * 0.64) / POPOVER_H) : (S.H - S.bar - 40) / POPOVER_H;
  const pw = POPOVER_W * s;
  const left = S.format === 'wide' ? Math.min(S.ramX - 300 * s, S.W - 60 - pw) : S.W - 60 - pw;
  const top = S.bar + 4;
  const arrowX = (S.ramX - left) / s;

  const text: React.CSSProperties =
    S.format === 'wide'
      ? { left: 140, top: 0, width: left - 240, height: S.H, justifyContent: 'center' }
      : S.format === 'tall'
        ? { left: 90, top: top + POPOVER_H * s + 40, width: S.W - 180, height: 500, justifyContent: 'flex-start' }
        : { left: 70, top: 0, width: left - 110, height: S.H, justifyContent: 'center' };
  const k = S.format === 'square' ? 0.72 : S.format === 'tall' ? 1.05 : 1;

  return (
    <AbsoluteFill style={{ fontFamily: FONT, opacity: 1 - out }}>
      <div style={{ position: 'absolute', left, top, width: POPOVER_W, height: POPOVER_H, transform: `scale(${s})`, transformOrigin: '0 0' }}>
        {/* Opens from its arrow, under the item */}
        <div style={{ position: 'absolute', inset: 0, transform: `scale(${0.92 + 0.08 * op})`, transformOrigin: `${arrowX}px 0`, opacity: op }}>
          <Popover arrowX={arrowX} sweep={prog(frame, 6, 40)} draw={prog(frame, 14, 62)} />
        </div>
      </div>
      <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', ...text }}>
        <div style={{ color: C.text, fontSize: 84 * k, fontWeight: 780, letterSpacing: '-0.035em', lineHeight: 1.04 }}>
          <Words text="Know who is using your RAM." at={10} step={3} />
        </div>
        <div style={{ marginTop: 26 * k, color: C.text2, fontSize: 32 * k, lineHeight: 1.38 }}>
          <Words text="MemStats lives in the menu bar and splits memory by user, app and process." at={26} step={1} />
        </div>
      </div>
      <Cursor
        path={[
          [0, S.ramX + 8, S.bar / 2 + 4],
          [16, S.ramX + 40, S.bar * 2.2],
        ]}
        size={S.format === 'tall' ? 34 : 28}
        hideAt={10}
      />
    </AbsoluteFill>
  );
};
