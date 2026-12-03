import { useVideoConfig } from 'remotion';

export type Format = 'wide' | 'tall' | 'square';
export type Box = { x: number; y: number; w: number; h: number };

export type Stage = {
  format: Format;
  W: number;
  H: number;
  /** Height of the menu bar across the top */
  bar: number;
  /** Centre x of the MemStats item in the menu bar */
  ramX: number;
  /** Title and text of a feature scene */
  text: Box;
  /** The picture of a feature scene */
  visual: Box;
  /** Font scale for the text block */
  k: number;
  /** The picture sits at the top of its box, right under the text, instead of in its middle */
  top?: boolean;
};

/** One scene tree, three frames: every box comes from the composition size. */
export const useStage = (): Stage => {
  const { width: W, height: H } = useVideoConfig();
  const format: Format = W > H ? 'wide' : H > W ? 'tall' : 'square';
  if (format === 'wide') {
    return {
      format, W, H, bar: 40, ramX: W - 250, k: 1,
      text: { x: 140, y: 100, w: 640, h: H - 160 },
      visual: { x: 840, y: 90, w: W - 900, h: H - 130 },
    };
  }
  if (format === 'tall') {
    return {
      format, W, H, bar: 52, ramX: W - 330, k: 1.1, top: true,
      text: { x: 90, y: 250, w: W - 180, h: 420 },
      visual: { x: 60, y: 720, w: W - 120, h: H - 800 },
    };
  }
  return {
    format, W, H, bar: 40, ramX: W - 280, k: 0.84,
    text: { x: 80, y: 84, w: W - 160, h: 250 },
    visual: { x: 80, y: 340, w: W - 160, h: H - 380 },
  };
};
