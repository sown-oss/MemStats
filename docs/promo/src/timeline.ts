import { interpolate } from 'remotion';

// Scene lengths in frames (30 fps). Video.tsx plays them in this order.
export const LEN = {
  intro: 118,
  open: 96,
  users: 150,
  history: 165,
  apps: 165,
  quit: 180,
  settings: 140,
  light: 120,
  outro: 150,
};
export type SceneId = keyof typeof LEN;

export const START = (() => {
  let at = 0;
  const out = {} as Record<SceneId, number>;
  for (const id of Object.keys(LEN) as SceneId[]) {
    out[id] = at;
    at += LEN[id];
  }
  return out;
})();

export const TOTAL = Object.values(LEN).reduce((n, f) => n + f, 0);

/** Frames of the Intro where the RAM climbs, and of the Quit scene where it drops after node quits. */
export const RAM_CLIMB = [18, 64];
export const QUIT_GONE = 132;
/** Frame of the Intro where its large RAM item lands in the menu bar */
export const INTRO_LANDS = 98;
/** Frame of the Intro where the pointer clicks the item: its ring (14 frames) ends before the cut */
export const INTRO_CLICK = 104;

/**
 * Used RAM in percent at a frame of the whole video: it climbs in the Intro, holds while
 * the popover shows where it went, and drops once node is force quit.
 */
export const ramAt = (frame: number) => {
  const drop = START.quit + QUIT_GONE;
  return interpolate(frame, [RAM_CLIMB[0], RAM_CLIMB[1], drop, drop + 22], [41, 88, 88, 68], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
};
