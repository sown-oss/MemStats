// Inter and JetBrains Mono (both OFL-1.1) come from npm, pinned in package.json,
// so a render never depends on the fonts of the machine.
import '@fontsource-variable/inter';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/600.css';
import { continueRender, delayRender } from 'remotion';

// Hold every frame until the fonts are in, or the first frames of a render tab
// can paint in a fallback font.
const handle = delayRender('Loading fonts');
Promise.all([
  document.fonts.load('400 20px "Inter Variable"'),
  document.fonts.load('700 20px "Inter Variable"'),
  document.fonts.load('400 20px "JetBrains Mono"'),
  document.fonts.load('600 20px "JetBrains Mono"'),
])
  .then(() => document.fonts.ready)
  // A font that fails to load shows in the stills; a render must not hang on it
  .catch((e) => console.error('Font load failed', e))
  .finally(() => continueRender(handle));
