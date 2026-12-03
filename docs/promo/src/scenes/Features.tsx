import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { LEN, QUIT_GONE, ramAt, START } from '../timeline';
import { PROCS } from '../data';
import { clamp, Feature, prog } from '../ui/Kit';
import { Cursor } from '../ui/Cursor';
import { RamItem } from '../ui/MenuBar';
import { AppsSection, APPS_BUTTON, APPS_H, APPS_W } from '../ui/Apps';
import { HistorySection, HISTORY_BUTTON, HISTORY_H, HISTORY_W } from '../ui/History';
import { CONFIRM_Y, MENU, ProcsSection, PROCS_H, PROCS_W, ReturnCap } from '../ui/Procs';
import { sectionRowY, SET_X, SettingsWindow, SETTINGS_H, SETTINGS_W } from '../ui/Settings';
import { ringPoint, sliceAngles, UsersSection, USERS_H, USERS_W } from '../ui/Users';

/** A press of a button: 0, 1 at `at`, back to 0. */
const press = (frame: number, at: number) => interpolate(frame, [at - 2, at, at + 4], [0, 1, 0], clamp);
const CURSOR = 17;

/** Top Users: the donut draws in, the pointer hovers alice, then picks bob to filter by him. */
export const Users: React.FC = () => {
  const frame = useCurrentFrame();
  const sl = sliceAngles();
  const alice = ringPoint(sl[0].mid);
  const bob = ringPoint(sl[1].mid);
  const onAlice = frame < 77;
  const focusP = onAlice ? prog(frame, 50, 56) * (1 - prog(frame, 70, 76)) : prog(frame, 80, 86);
  return (
    <Feature frames={LEN.users} tag="Top Users" title="Per user, not just per app." sub="See who is using the memory on a shared Mac. Click a slice to filter every list." w={USERS_W} h={USERS_H}>
      <UsersSection sweep={prog(frame, 8, 42)} focus={onAlice ? 'alice' : 'bob'} focusP={focusP} filtered={prog(frame, 94, 102)} />
      <Cursor
        path={[
          [30, 330, 300],
          [50, alice.x + 8, alice.y],
          [70, alice.x + 8, alice.y],
          [84, bob.x - 6, bob.y],
          [112, bob.x - 6, bob.y],
          [134, 320, 290],
        ]}
        clicks={[92]}
        size={CURSOR}
      />
    </Feature>
  );
};

/** History: the line draws in with bob's dashed line and the growth hint, then switches to the heatmap. */
export const History: React.FC = () => {
  const frame = useCurrentFrame();
  const btn = { x: HISTORY_BUTTON.x + HISTORY_BUTTON.w / 2, y: 18 };
  return (
    <Feature frames={LEN.history} tag="History" title="Watch it climb." sub="A short history colored by pressure, with a hint when a user keeps growing." w={HISTORY_W} h={HISTORY_H}>
      <HistorySection draw={prog(frame, 8, 62)} bob={prog(frame, 52, 66)} hint={prog(frame, 62, 74)} mode={prog(frame, 102, 114)} heatF={frame - 104} pressed={press(frame, 100)} />
      <Cursor
        path={[
          [78, 250, 300],
          [96, btn.x + 6, btn.y + 4],
          [128, btn.x + 6, btn.y + 4],
          [148, 280, 250],
        ]}
        clicks={[100]}
        size={CURSOR}
      />
    </Feature>
  );
};

/** Top Apps: helpers roll up into their app, then the list turns into a treemap. */
export const Apps: React.FC = () => {
  const frame = useCurrentFrame();
  const btn = { x: APPS_BUTTON.x + APPS_BUTTON.w / 2, y: 18 };
  return (
    <Feature frames={LEN.apps} tag="Top Apps" title="Helpers grouped into apps." sub="Dozens of helper processes roll up under the app you launched." w={APPS_W} h={APPS_H}>
      <AppsSection rows={interpolate(frame, [6, 34], [0, 1], clamp)} count={prog(frame, 14, 58)} tree={prog(frame, 94, 118)} pressed={press(frame, 92)} />
      <Cursor
        path={[
          [64, 260, 260],
          [86, btn.x + 6, btn.y + 4],
          [118, btn.x + 6, btn.y + 4],
          [140, 250, 190],
        ]}
        clicks={[92]}
        size={CURSOR}
      />
    </Feature>
  );
};

/**
 * Quit: right-click node, Force Quit, confirm at the row with Return. The row shows
 * Quitting… and leaves, and the menu bar falls back to green.
 */
export const Quit: React.FC = () => {
  const frame = useCurrentFrame();
  const hover = frame < 51 ? -1 : frame < 57 ? 0 : 1;
  const confirm = prog(frame, 66, 78) * (1 - prog(frame, 104, 112));
  const enter = press(frame, 100);
  const ramShow = prog(frame, 122, 130);
  return (
    <Feature frames={LEN.quit} tag="Quit and Force Quit" title="Quit it from the row." sub="Right-click your own app or process. Return confirms." w={PROCS_W} h={410} panel={{ w: PROCS_W, h: PROCS_H }}>
      <ProcsSection
        rows={interpolate(frame, [4, 30], [0, 1], clamp)}
        rowHi={prog(frame, 36, 42) * (1 - prog(frame, 64, 70))}
        menu={prog(frame, 45, 51) * (1 - prog(frame, 64, 68))}
        hover={hover}
        confirm={confirm}
        enter={enter}
        quitting={frame >= 102 ? 1 : 0}
        gone={prog(frame, QUIT_GONE - 10, QUIT_GONE + 4)}
        nodeGb={PROCS[0].gb - 0.24 + 0.24 * prog(frame, 0, 50)}
      />
      <ReturnCap x={190} y={360} show={prog(frame, 84, 92) * (1 - prog(frame, 112, 118))} press={enter} />
      <div style={{ position: 'absolute', left: 190, top: 378, transform: `translate(-50%, -50%) scale(${0.9 + 0.1 * ramShow})`, opacity: ramShow }}>
        <RamItem ram={ramAt(START.quit + frame)} size={26} />
      </div>
      <Cursor
        path={[
          [24, 300, 260],
          [40, 196, 88],
          [47, 196, 88],
          [53, 224, MENU.item(0)],
          [59, 236, MENU.item(1)],
          [72, 236, MENU.item(1)],
          [86, 300, CONFIRM_Y + 50],
        ]}
        clicks={[44, 64]}
        size={CURSOR}
        hideAt={86}
      />
    </Feature>
  );
};

/** Settings: History becomes a heatmap, Top Apps is hidden, Top Processes moves up. */
export const Settings: React.FC = () => {
  const frame = useCurrentFrame();
  const swap = prog(frame, 90, 104);
  return (
    <Feature frames={LEN.settings} tag="Settings" title="Your popover, your way." sub="Pick the sections, their order and their style." w={SETTINGS_W} h={SETTINGS_H} max={2} panel={false}>
      <SettingsWindow
        histStyle={frame < 42 ? 'Line' : 'Heatmap'}
        pickerPressed={press(frame, 40)}
        appsOn={1 - prog(frame, 62, 68)}
        checkPressed={press(frame, 62)}
        swap={swap}
        upPressed={press(frame, 88)}
      />
      <Cursor
        path={[
          [18, 400, 320],
          [36, SET_X.picker + 4, sectionRowY(1) + 4],
          [44, SET_X.picker + 4, sectionRowY(1) + 4],
          [58, SET_X.check + 4, sectionRowY(2) + 4],
          [66, SET_X.check + 4, sectionRowY(2) + 4],
          [84, SET_X.up + 4, sectionRowY(3) + 4],
          [90, SET_X.up + 4, sectionRowY(3) + 4],
          [104, SET_X.up + 4, sectionRowY(2) + 4],
          [124, 300, 440],
        ]}
        clicks={[40, 62, 88]}
        size={CURSOR}
      />
    </Feature>
  );
};
