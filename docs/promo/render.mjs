// Renders the video, or stills for checking a frame. One bundle for every output.
//   node render.mjs                     -> out/memstats-{wide,tall,square}.mp4
//   node render.mjs --stills 20,100     -> out/stills/{format}-{frame}.png
import path from 'node:path';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';

const root = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const FORMATS = ['wide', 'tall', 'square'];

/** The value after a flag, or null when the flag is not there. */
const flag = (name) => {
  const i = args.indexOf(name);
  if (i < 0) return null;
  const value = args[i + 1];
  if (!value || value.startsWith('--')) throw new Error(`${name} needs a value`);
  return value;
};

const stillsArg = flag('--stills');
const frames = stillsArg ? stillsArg.split(',').map(Number) : [];
if (frames.some((f) => !Number.isInteger(f) || f < 0)) throw new Error(`--stills takes frame numbers: ${stillsArg}`);
const only = flag('--only')?.split(',') ?? FORMATS;
for (const id of only) if (!FORMATS.includes(id)) throw new Error(`--only takes ${FORMATS.join(', ')}: ${id}`);

const serveUrl = await bundle({ entryPoint: path.join(root, 'src/index.ts'), rootDir: root, publicDir: path.join(root, 'public') });

for (const id of only) {
  const composition = await selectComposition({ serveUrl, id });
  if (stillsArg) {
    mkdirSync(path.join(root, 'out/stills'), { recursive: true });
    for (const frame of frames) {
      const output = path.join(root, `out/stills/${id}-${frame}.png`);
      await renderStill({ serveUrl, composition, frame, output });
      console.log(output);
    }
  } else {
    const output = path.join(root, `out/memstats-${id}.mp4`);
    await renderMedia({
      serveUrl,
      composition,
      codec: 'h264',
      // Lossless frames into the encoder: JPEG bands the dark gradients
      imageFormat: 'png',
      crf: 18,
      pixelFormat: 'yuv420p',
      muted: true,
      outputLocation: output,
      onProgress: ({ progress }) => process.stdout.write(`\r${id} ${Math.round(progress * 100)}%`),
    });
    console.log(`\n${output}`);
  }
}
