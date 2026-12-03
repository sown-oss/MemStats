import React from 'react';
import { C, FONT } from '../theme';
import { useStage } from '../stage';
import { ChipIcon } from './Icons';

/** The menu bar color: green normal, orange warning, red critical (75% and 90% in this demo). */
export const pressureColor = (ram: number) => (ram < 75 ? C.accent : ram < 90 ? C.warn : C.crit);

/** The MemStats menu bar item: chip and "RAM 88%", in the pressure color. */
export const RamItem: React.FC<{ ram: number; size: number }> = ({ ram, size }) => {
  const color = pressureColor(ram);
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: size * 0.28, color, fontFamily: FONT, fontSize: size, fontWeight: 600, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', lineHeight: 1 }}>
      <ChipIcon size={size * 1.08} color={color} />
      RAM {Math.round(ram)}%
    </span>
  );
};

/** Across the top of every scene: the item with a highlight while the popover is open, and a clock. */
export const MenuBar: React.FC<{ ram: number; active: number; opacity: number; item: number }> = ({ ram, active, opacity, item }) => {
  const S = useStage();
  const size = S.bar * 0.44;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: S.W, height: S.bar, opacity, background: 'rgba(24,24,23,0.72)', boxShadow: 'inset 0 -1px 0 rgba(255,255,255,0.06)', fontFamily: FONT }}>
      <div
        style={{
          position: 'absolute',
          left: S.ramX,
          top: S.bar / 2,
          transform: 'translate(-50%, -50%)',
          padding: `${S.bar * 0.12}px ${S.bar * 0.24}px`,
          borderRadius: S.bar * 0.18,
          background: `rgba(255,255,255,${0.16 * active})`,
          opacity: item,
        }}
      >
        <RamItem ram={ram} size={size} />
      </div>
      <div style={{ position: 'absolute', right: S.bar * 0.6, top: 0, height: S.bar, display: 'flex', alignItems: 'center', color: C.text, fontSize: size, fontWeight: 500 }}>Thu 3 Dec&nbsp;&nbsp;9:41</div>
    </div>
  );
};
