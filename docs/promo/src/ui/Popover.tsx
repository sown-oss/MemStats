import React from 'react';
import { M } from '../theme';
import { HistorySection } from './History';
import { GearIcon, PulseIcon } from './Icons';
import { Panel } from './Mac';
import { UsersSection, USERS_H } from './Users';

export const POPOVER_W = 380;
export const POPOVER_H = 710;
const ARROW = 10;

/**
 * The popover as it opens under the menu bar item: header, Top Users, then History
 * running off the bottom (the real one scrolls). `arrowX` puts its arrow under the item.
 */
export const Popover: React.FC<{ arrowX: number; sweep: number; draw: number }> = ({ arrowX, sweep, draw }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: POPOVER_W, height: POPOVER_H }}>
    <svg width={28} height={ARROW + 1} style={{ position: 'absolute', left: arrowX - 14, top: 0 }}>
      <path d={`M0 ${ARROW + 1} L14 0 L28 ${ARROW + 1} Z`} fill={M.panel} />
    </svg>
    <div style={{ position: 'absolute', left: 0, top: ARROW, width: POPOVER_W, height: POPOVER_H - ARROW }}>
      <Panel w={POPOVER_W} h={POPOVER_H - ARROW}>
        <div style={{ position: 'absolute', left: 16, top: 12 }}>
          <PulseIcon size={20} color={M.text2} />
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 44, display: 'grid', placeItems: 'center', fontSize: 16, fontWeight: 700 }}>MemStats</div>
        <div style={{ position: 'absolute', right: 16, top: 12 }}>
          <GearIcon size={20} color={M.text2} />
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 44, height: 1, background: M.line }} />
        <div style={{ position: 'absolute', left: 0, top: 52 }}>
          <UsersSection sweep={sweep} />
        </div>
        <div style={{ position: 'absolute', left: 0, top: 52 + USERS_H }}>
          <HistorySection draw={draw} />
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 70, background: `linear-gradient(transparent, ${M.panel})` }} />
      </Panel>
    </div>
  </div>
);
