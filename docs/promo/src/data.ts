import { C } from './theme';

// Made-up numbers for a 16 GB Mac shared by three accounts. Used is 14.08 GB, 88%.
export const TOTAL_GB = 16;
export const USED_GB = 14.08;

export type Slice = { name: string; gb: number; color: string };
export const SLICES: Slice[] = [
  { name: 'alice', gb: 6.4, color: C.blue },
  { name: 'bob', gb: 4.3, color: C.purple },
  { name: 'guest', gb: 2.1, color: C.teal },
  { name: 'Others', gb: 1.28, color: C.gray },
  { name: 'Free', gb: 1.92, color: C.green },
];

/** "4.30 GB", or "640 MB" under 1 GB, as the popover writes them. */
export const gb = (v: number) => (v >= 1 ? `${v.toFixed(2)} GB` : `${Math.round(v * 1000)} MB`);
export const pct = (v: number) => `${Math.round((v / TOTAL_GB) * 100)}%`;

// History: one sample every 3 s. Used RAM climbs from 41% to 88%, bob's memory
// climbs over the last 12 samples (the growth hint).
export const HIST_N = 60;
export const usedAt = (i: number) => {
  const t = i / (HIST_N - 1);
  const base = 6.6 + 7.5 / (1 + Math.exp(-(t - 0.5) * 11));
  return Math.min(15.2, base + Math.sin(i * 1.7) * 0.1 + Math.sin(i * 0.53) * 0.16);
};
export const bobAt = (i: number) => (i < HIST_N - 12 ? 3.1 + Math.sin(i * 0.9) * 0.05 : 3.1 + ((i - (HIST_N - 12)) / 11) * 1.2);
/** Pressure turns to warning at 75% of the RAM in this demo. */
export const WARN_GB = 12;

export type Glyph = 'safari' | 'xcode' | 'code' | 'slack' | 'docker' | 'mail' | 'music' | 'doc';

/** Top Apps: helpers rolled up into the app. `change` is the treemap color, -2 lower to +2 higher. */
export const APPS: { name: string; procs: number; gb: number; glyph: Glyph; change: number }[] = [
  { name: 'Safari', procs: 31, gb: 4.62, glyph: 'safari', change: 0 },
  { name: 'Xcode', procs: 7, gb: 3.38, glyph: 'xcode', change: -1 },
  { name: 'Visual Studio Code', procs: 25, gb: 2.8, glyph: 'code', change: 2 },
  { name: 'Slack', procs: 6, gb: 1.42, glyph: 'slack', change: -2 },
  { name: 'Docker', procs: 4, gb: 1.2, glyph: 'docker', change: 0 },
  { name: 'Mail', procs: 2, gb: 0.64, glyph: 'mail', change: 1 },
];

/** Top Processes. The Mac's user is bob, so node (his) can be quit. */
export const PROCS: { user: string; pid: number; name: string; gb: number; glyph: Glyph }[] = [
  { user: 'bob', pid: 812, name: 'node', gb: 3.12, glyph: 'doc' },
  { user: 'alice', pid: 501, name: 'Safari', gb: 2.34, glyph: 'safari' },
  { user: 'bob', pid: 640, name: 'Xcode', gb: 1.96, glyph: 'xcode' },
  { user: 'alice', pid: 502, name: 'Mail', gb: 1.27, glyph: 'mail' },
  { user: 'guest', pid: 733, name: 'Music', gb: 0.65, glyph: 'music' },
  { user: 'bob', pid: 905, name: 'Slack', gb: 0.61, glyph: 'slack' },
];
