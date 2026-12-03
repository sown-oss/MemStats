import React from 'react';
import { AbsoluteFill, Series, useCurrentFrame } from 'remotion';
import './fonts';
import { INTRO_CLICK, INTRO_LANDS, LEN, ramAt, START, type SceneId } from './timeline';
import { Backdrop, prog } from './ui/Kit';
import { MenuBar } from './ui/MenuBar';
import { Apps, History, Quit, Settings, Users } from './scenes/Features';
import { Intro } from './scenes/Intro';
import { Light } from './scenes/Light';
import { Open } from './scenes/Open';
import { Outro } from './scenes/Outro';

const SCENES: Record<SceneId, React.FC> = {
  intro: Intro,
  open: Open,
  users: Users,
  history: History,
  apps: Apps,
  quit: Quit,
  settings: Settings,
  light: Light,
  outro: Outro,
};

/**
 * The backdrop and the menu bar run under the whole video (its RAM follows ramAt);
 * the scenes play over them in order, each fading in and out on its own.
 */
export const Video: React.FC = () => {
  const frame = useCurrentFrame();
  // The item stays highlighted while the popover is open
  const active = prog(frame, INTRO_CLICK, INTRO_CLICK + 3) - prog(frame, START.users - 14, START.users - 4);
  return (
    <AbsoluteFill>
      <Backdrop frame={frame} />
      {/* The item shows once the Intro's large copy of it lands there */}
      <MenuBar ram={ramAt(frame)} active={active} opacity={prog(frame, 0, 10)} item={prog(frame, INTRO_LANDS - 2, INTRO_LANDS + 1)} />
      <Series>
        {(Object.keys(LEN) as SceneId[]).map((id) => {
          const C = SCENES[id];
          return (
            <Series.Sequence key={id} durationInFrames={LEN[id]} name={id}>
              <C />
            </Series.Sequence>
          );
        })}
      </Series>
    </AbsoluteFill>
  );
};
