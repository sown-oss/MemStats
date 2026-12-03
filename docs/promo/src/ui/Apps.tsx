import React from 'react';
import { M } from '../theme';
import { APPS, gb } from '../data';
import { prog, lerp } from './Kit';
import { Card, HeaderButton, SectionTitle, T } from './Mac';
import { AppGlyph } from './Icons';

export const APPS_W = 380;
export const APPS_H = 340;
export const APPS_BUTTON = { x: 380 - 8 - 84, y: 5, w: 84 };

type R = { x: number; y: number; w: number; h: number };
const ROW = (i: number): R => ({ x: 14, y: 70 + i * 36, w: 352, h: 32 });

/** Treemap tiles: area is memory. Columns of whole apps, as the app's squarified layout gives here. */
const TILES: R[] = (() => {
  const area = { x: 18, y: 50, w: 344, h: 236 };
  const gap = 4;
  const cols = [[0], [1, 2], [3, 4, 5]];
  const total = APPS.reduce((n, a) => n + a.gb, 0);
  const out: R[] = [];
  let x = area.x;
  for (const col of cols) {
    const sum = col.reduce((n, i) => n + APPS[i].gb, 0);
    const w = ((area.w - gap * (cols.length - 1)) * sum) / total;
    let y = area.y;
    for (const i of col) {
      const h = ((area.h - gap * (col.length - 1)) * APPS[i].gb) / sum;
      out[i] = { x, y, w, h };
      y += h + gap;
    }
    x += w + gap;
  }
  return out;
})();

/** Change since the last sample: green lower, gray same, red higher. */
const CHANGE: Record<number, string> = { [-2]: '#45914f', [-1]: '#3f6f45', 0: '#4b4b49', 1: '#8a4a44', 2: '#d9534a' };
const SCALE = ['#4fb563', '#45914f', '#3f6f45', '#4b4b49', '#8a4a44', '#b84d44', '#e5534b'];

/**
 * Top Apps: each app with its helpers rolled in. `rows` brings the list in, `count`
 * ticks the process counts up as helpers roll in, `tree` morphs the rows into treemap tiles.
 */
export const AppsSection: React.FC<{ rows: number; count?: number; tree?: number; pressed?: number }> = ({ rows, count = 1, tree = 0, pressed = 0 }) => {
  const listText = Math.max(0, 1 - tree * 2.2);
  const tileText = Math.max(0, tree * 2 - 1);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: APPS_W, height: APPS_H }}>
      <SectionTitle>Top Apps ({APPS.length})</SectionTitle>
      <HeaderButton label={tree > 0.5 ? 'List' : 'Treemap'} {...APPS_BUTTON} pressed={pressed} />
      <Card y={40} h={292} />
      <div style={{ opacity: listText }}>
        <T x={52} y={56} style={{ fontSize: 11.5, fontWeight: 600, color: M.text2, letterSpacing: '0.04em' }}>
          APP
        </T>
        <T x={286} y={56} right style={{ fontSize: 11.5, fontWeight: 600, color: M.text2, letterSpacing: '0.04em' }}>
          PROCS
        </T>
        <T x={356} y={56} right style={{ fontSize: 11.5, fontWeight: 600, color: M.text2, letterSpacing: '0.04em' }}>
          MEM
        </T>
      </div>
      {APPS.map((a, i) => {
        const p = prog(rows, i * 0.12, i * 0.12 + 0.4);
        const from = ROW(i);
        const to = TILES[i];
        const r = { x: lerp(from.x, to.x, tree), y: lerp(from.y, to.y, tree), w: lerp(from.w, to.w, tree), h: lerp(from.h, to.h, tree) };
        const procs = Math.max(1, Math.round(a.procs * count));
        return (
          <div
            key={a.name}
            style={{
              position: 'absolute',
              left: r.x,
              top: r.y,
              width: r.w,
              height: r.h,
              borderRadius: lerp(6, 5, tree),
              opacity: p,
              transform: `translateY(${(1 - p) * 10}px)`,
              overflow: 'hidden',
            }}
          >
            <div style={{ position: 'absolute', inset: 0, background: CHANGE[a.change], opacity: tree }} />
            {/* List row */}
            <div style={{ position: 'absolute', inset: 0, opacity: listText }}>
              <div style={{ position: 'absolute', left: 8, top: 5 }}>
                <AppGlyph glyph={a.glyph} size={22} />
              </div>
              <div style={{ position: 'absolute', left: 38, top: 0, height: 32, display: 'flex', alignItems: 'center', fontSize: 14 }}>{a.name}</div>
              <div style={{ position: 'absolute', right: 352 - 272, top: 0, height: 32, display: 'flex', alignItems: 'center', fontSize: 14, color: M.text2, fontVariantNumeric: 'tabular-nums' }}>{procs}</div>
              <div style={{ position: 'absolute', right: 10, top: 0, height: 32, display: 'flex', alignItems: 'center', fontSize: 14, color: M.text2, fontVariantNumeric: 'tabular-nums' }}>{gb(a.gb)}</div>
            </div>
            {/* Treemap tile */}
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, opacity: tileText, padding: 4, textAlign: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, maxWidth: '100%' }}>
                {to.w > 70 ? <AppGlyph glyph={a.glyph} size={16} /> : null}
                <span style={{ fontSize: 13, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.name}</span>
              </div>
              <div style={{ fontSize: 12.5, fontWeight: 600, color: 'rgba(255,255,255,0.85)' }}>{gb(a.gb)}</div>
              {to.h > 70 ? <div style={{ fontSize: 12, fontWeight: 500, color: 'rgba(255,255,255,0.7)' }}>{a.procs} processes</div> : null}
            </div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 20, top: 297, display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: M.text2, opacity: tileText }}>
        Lower
        {SCALE.map((c) => (
          <span key={c} style={{ width: 12, height: 12, borderRadius: 3, background: c }} />
        ))}
        Higher
        <span style={{ marginLeft: 6, color: M.text3 }}>Change since last sample</span>
      </div>
    </div>
  );
};
