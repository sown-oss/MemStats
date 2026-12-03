// The site's dark tokens (index.html on the `page` branch) plus the macOS dark system
// colors the popover draws with. Green, orange and red mean memory pressure only.
export const C = {
  bg: '#0f0f0e',
  surface: '#1c1c1b',
  surface2: '#252524',
  border: '#2d2d2b',
  borderHi: '#46463f',
  text: '#f1f0ec',
  text2: '#a3a29c',
  text3: '#6c6b66',
  accent: '#3fb579',
  warn: '#e8913a',
  crit: '#ef6a5f',
  // Slices of the donut, as PopoverStyle.userColor picks them (never green, orange or red)
  blue: '#4d7cfe',
  purple: '#b26cf0',
  teal: '#45c6d6',
  gray: '#8e8e93',
  green: '#32b85c',
};

/** The popover's own dark UI, drawn at its size in points. */
export const M = {
  panel: 'rgba(38, 38, 36, 0.97)',
  card: 'rgba(255, 255, 255, 0.05)',
  line: 'rgba(255, 255, 255, 0.08)',
  text: '#f2f2f0',
  text2: 'rgba(235, 235, 230, 0.62)',
  text3: 'rgba(235, 235, 230, 0.36)',
  button: 'rgba(255, 255, 255, 0.11)',
  menuHi: '#2f6fd6',
};

export const FONT = '"Inter Variable", sans-serif';
export const MONO = '"JetBrains Mono", monospace';
export const FPS = 30;
