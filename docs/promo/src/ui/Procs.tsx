import React from 'react';
import { C, M, MONO } from '../theme';
import { gb, PROCS } from '../data';
import { prog } from './Kit';
import { Card, HeaderButton, SectionTitle, T } from './Mac';
import { AppGlyph, ReturnKey } from './Icons';

export const PROCS_W = 380;
export const PROCS_H = 330;
const ROW_Y = 70;
const ROW_H = 36;
/** The context menu's top left and its rows, for the pointer of a scene */
export const MENU = { x: 204, y: 96, w: 150, item: (i: number) => 96 + 5 + (i < 2 ? i * 26 : 2 * 26 + 10 + (i - 2) * 26) + 13 };
/** The confirm box's buttons, for the pointer of a scene */
export const CONFIRM_Y = ROW_Y + 76 - 8 - 13;

const MENU_ITEMS = ['Quit', 'Force Quit', 'Copy PID'];

/**
 * Top Processes with the Force Quit of node: `menu` is the right-click menu (and
 * `hover` its highlighted row), `confirm` the confirm box at the row, `quitting` the
 * "Quitting…" row, `gone` the row leaving. `nodeGb` is node's memory as it grows.
 */
export const ProcsSection: React.FC<{
  rows: number;
  rowHi?: number;
  menu?: number;
  hover?: number;
  confirm?: number;
  enter?: number;
  quitting?: number;
  gone?: number;
  nodeGb?: number;
}> = ({ rows, rowHi = 0, menu = 0, hover = -1, confirm = 0, enter = 0, quitting = 0, gone = 0, nodeGb = PROCS[0].gb }) => {
  const extra = 44 * confirm * (1 - gone);
  const head = { fontSize: 11.5, fontWeight: 600, color: M.text2, letterSpacing: '0.04em' };
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: PROCS_W, height: PROCS_H }}>
      <SectionTitle>Top Processes ({gone > 0.5 ? PROCS.length - 1 : PROCS.length})</SectionTitle>
      <HeaderButton label="Treemap" x={380 - 8 - 84} y={5} w={84} />
      <Card y={40} h={282} />
      <T x={22} y={56} style={head}>
        USER
      </T>
      <T x={88} y={56} style={head}>
        PID
      </T>
      <T x={176} y={56} style={head}>
        PROCESS
      </T>
      <T x={356} y={56} right style={head}>
        MEM
      </T>
      {PROCS.map((p, i) => {
        const appear = prog(rows, i * 0.1, i * 0.1 + 0.4);
        const node = i === 0;
        const y = node ? ROW_Y : ROW_Y + i * ROW_H + extra - ROW_H * gone;
        const op = appear * (node ? 1 - gone : 1);
        const mono: React.CSSProperties = { fontFamily: MONO, fontSize: 13, color: M.text2 };
        return (
          <div key={p.pid} style={{ position: 'absolute', left: 14, top: y, width: 352, height: ROW_H - 4, opacity: op, transform: `translateY(${(1 - appear) * 10}px)` }}>
            {node ? <div style={{ position: 'absolute', inset: 0, borderRadius: 6, background: `rgba(255,255,255,${0.07 * rowHi})` }} /> : null}
            <div style={{ position: 'absolute', inset: 0, opacity: node ? 1 - confirm : 1 }}>
              <T x={8} y={16} style={mono}>
                {p.user}
              </T>
              <T x={74} y={16} style={mono}>
                {p.pid}
              </T>
              <div style={{ position: 'absolute', left: 134, top: 6 }}>
                <AppGlyph glyph={p.glyph} size={20} />
              </div>
              <T x={162} y={16} style={{ fontSize: 14, color: node && quitting > 0 ? M.text2 : M.text }}>
                {node && quitting > 0 ? 'Quitting…' : p.name}
              </T>
              <T x={342} y={16} right pw={352} style={{ fontSize: 14, color: M.text2, fontVariantNumeric: 'tabular-nums' }}>
                {gb(node ? nodeGb : p.gb)}
              </T>
            </div>
          </div>
        );
      })}

      {/* Confirm at the row */}
      {confirm > 0 ? (
        <div
          style={{
            position: 'absolute',
            left: 14,
            top: ROW_Y,
            width: 352,
            height: 32 + 44 * confirm,
            borderRadius: 9,
            background: 'rgba(239,106,95,0.08)',
            boxShadow: `inset 0 0 0 1.5px rgba(239,106,95,${0.75 * confirm})`,
            opacity: 1 - gone,
            overflow: 'hidden',
          }}
        >
          <div style={{ position: 'absolute', left: 14, top: 12, fontSize: 14, fontWeight: 700, opacity: confirm }}>Force Quit “node” (PID 812)?</div>
          <HeaderButton label="Cancel" x={352 - 8 - 92 - 8 - 70} y={76 - 8 - 26} w={70} opacity={confirm} />
          <div style={{ position: 'absolute', left: 352 - 8 - 92, top: 76 - 8 - 26, width: 92, height: 26, borderRadius: 7, background: `rgba(239,106,95,${0.3 + 0.35 * enter})`, display: 'grid', placeItems: 'center', fontSize: 13, fontWeight: 600, opacity: confirm, transform: `scale(${1 - 0.05 * enter})` }}>
            Force Quit
          </div>
        </div>
      ) : null}

      {/* Right-click menu */}
      {menu > 0 ? (
        <div
          style={{
            position: 'absolute',
            left: MENU.x,
            top: MENU.y,
            width: MENU.w,
            height: 3 * 26 + 10 + 10,
            borderRadius: 9,
            background: 'rgba(46,46,44,0.98)',
            boxShadow: '0 0 0 0.5px rgba(255,255,255,0.18), 0 12px 30px rgba(0,0,0,0.5)',
            opacity: menu,
            transform: `scale(${0.95 + 0.05 * menu})`,
            transformOrigin: '0 0',
          }}
        >
          {MENU_ITEMS.map((label, i) => {
            const top = MENU.item(i) - MENU.y - 13;
            return (
              <div key={label} style={{ position: 'absolute', left: 5, top, width: MENU.w - 10, height: 26, borderRadius: 5, background: hover === i ? M.menuHi : 'transparent', display: 'flex', alignItems: 'center', paddingLeft: 12, fontSize: 14 }}>
                {label}
              </div>
            );
          })}
          <div style={{ position: 'absolute', left: 14, right: 14, top: 5 + 2 * 26 + 5, height: 1, background: M.line }} />
        </div>
      ) : null}
    </div>
  );
};

/** A big Return keycap under the section, pressed at `press`. */
export const ReturnCap: React.FC<{ x: number; y: number; show: number; press: number }> = ({ x, y, show, press }) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      height: 40,
      padding: '0 16px',
      borderRadius: 9,
      background: `rgba(255,255,255,${0.1 + 0.1 * press})`,
      boxShadow: `0 ${4 - 3 * press}px 0 rgba(0,0,0,0.45), inset 0 0 0 1px rgba(255,255,255,0.14)`,
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      fontSize: 15,
      fontWeight: 600,
      color: C.text,
      opacity: show,
      transform: `translate(-50%, ${3 * press + (1 - show) * 10}px)`,
    }}
  >
    <ReturnKey size={18} color={C.text} />
    return
  </div>
);
