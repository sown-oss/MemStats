import React from 'react';
import { Composition } from 'remotion';
import { FPS } from './theme';
import { TOTAL } from './timeline';
import { Video } from './Video';

// One video, three frames. Every scene lays itself out from the composition size.
export const Root: React.FC = () => (
  <>
    <Composition id="wide" component={Video} durationInFrames={TOTAL} fps={FPS} width={1920} height={1080} />
    <Composition id="tall" component={Video} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="square" component={Video} durationInFrames={TOTAL} fps={FPS} width={1080} height={1080} />
  </>
);
