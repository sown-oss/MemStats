import React from 'react';
import { M } from '../theme';
import { lerp } from './Kit';
import { Panel, T } from './Mac';
import { Check, Chevron, Stepper } from './Icons';

export const SETTINGS_W = 460;
export const SETTINGS_H = 500;
const GROUP_Y = 200;
const ROW = 50;
/** Centre y of a row of the "Popover sections" group, by its place in the list */
export const sectionRowY = (place: number) => GROUP_Y + 25 + place * ROW;
/** Where the pointer clicks: the style pop-up, the check box and the up arrow */
export const SET_X = { picker: 336, check: 44, up: 384 };

const Group: React.FC<{ y: number; h: number; children: React.ReactNode }> = ({ y, h, children }) => (
  <div style={{ position: 'absolute', left: 20, top: y, width: 420, height: h, borderRadius: 11, background: M.card, boxShadow: `inset 0 0 0 0.5px ${M.line}` }}>{children}</div>
);

const Popup: React.FC<{ label: string; x: number; y: number; dim?: boolean; pressed?: number }> = ({ label, x, y, dim, pressed = 0 }) => (
  <>
    <T x={x - 20} y={y} right pw={460} style={{ fontSize: 14, color: dim ? M.text3 : M.text }}>
      {label}
    </T>
    <div style={{ position: 'absolute', left: x - 11, top: y - 11, width: 22, height: 22, borderRadius: 99, background: `rgba(255,255,255,${0.1 + 0.15 * pressed})`, display: 'grid', placeItems: 'center', opacity: dim ? 0.45 : 1 }}>
      <Stepper size={14} color={M.text} />
    </div>
  </>
);

type Row = { name: string; style?: string; on: number };

/**
 * The Settings window: theme and language, then "Popover sections" with a check box,
 * a style and up and down arrows per section. `swap` moves Top Processes above Top Apps.
 */
export const SettingsWindow: React.FC<{ histStyle: string; pickerPressed?: number; appsOn: number; checkPressed?: number; swap: number; upPressed?: number }> = ({
  histStyle,
  pickerPressed = 0,
  appsOn,
  checkPressed = 0,
  swap,
  upPressed = 0,
}) => {
  const rows: (Row & { place: number; picker?: number; check?: number; up?: number })[] = [
    { name: 'Top Users', on: 1, place: 0 },
    { name: 'History', style: histStyle, on: 1, place: 1, picker: pickerPressed },
    { name: 'Top Apps', style: 'List', on: appsOn, place: lerp(2, 3, swap), check: checkPressed },
    { name: 'Top Processes', style: 'List', on: 1, place: lerp(3, 2, swap), up: upPressed },
  ];
  return (
    <Panel w={SETTINGS_W} h={SETTINGS_H} radius={16}>
      {/* Title bar */}
      {[22, 42, 62].map((x) => (
        <div key={x} style={{ position: 'absolute', left: x - 6.5, top: 22 - 6.5, width: 13, height: 13, borderRadius: 99, background: 'rgba(255,255,255,0.16)' }} />
      ))}
      <T x={86} y={22} style={{ fontSize: 14, fontWeight: 700, color: M.text2 }}>
        MemStats Settings
      </T>

      <Group y={58} h={100}>
        <div style={{ position: 'absolute', left: 16, right: 16, top: 50, height: 1, background: M.line }} />
      </Group>
      <T x={38} y={83} style={{ fontSize: 14 }}>
        Theme
      </T>
      <Popup label="Dark" x={410} y={83} />
      <T x={38} y={133} style={{ fontSize: 14 }}>
        Language
      </T>
      <Popup label="English" x={410} y={133} />

      <T x={38} y={182} style={{ fontSize: 14, fontWeight: 700 }}>
        Popover sections
      </T>
      <Group y={GROUP_Y} h={4 * ROW + 54}>
        {[1, 2, 3, 4].map((i) => (
          <div key={i} style={{ position: 'absolute', left: 16, right: 16, top: i * ROW, height: 1, background: M.line }} />
        ))}
      </Group>
      {rows.map((r) => {
        const y = sectionRowY(r.place);
        // Up is dimmed on the first row and down on the last, eased while a row moves
        const upOp = 0.3 + 0.7 * Math.min(1, r.place);
        const downOp = 0.3 + 0.7 * Math.min(1, 3 - r.place);
        return (
          <React.Fragment key={r.name}>
            <div
              style={{
                position: 'absolute',
                left: SET_X.check - 10,
                top: y - 10,
                width: 20,
                height: 20,
                borderRadius: 5,
                background: `rgba(255,255,255,${0.1 + 0.1 * r.on})`,
                display: 'grid',
                placeItems: 'center',
                transform: `scale(${1 - 0.08 * (r.check ?? 0)})`,
              }}
            >
              <div style={{ opacity: r.on, display: 'grid' }}>
                <Check size={15} color={M.text} />
              </div>
            </div>
            <T x={64} y={y} style={{ fontSize: 15, color: r.on > 0.5 ? M.text : M.text2 }}>
              {r.name}
            </T>
            {r.style ? <Popup label={r.style} x={SET_X.picker} y={y} dim={r.on < 0.5} pressed={r.picker} /> : null}
            <div style={{ position: 'absolute', left: SET_X.up - 11, top: y - 11, width: 22, height: 22, borderRadius: 6, display: 'grid', placeItems: 'center', background: `rgba(255,255,255,${0.15 * (r.up ?? 0)})`, opacity: upOp }}>
              <Chevron size={18} color={M.text} up />
            </div>
            <div style={{ position: 'absolute', left: SET_X.up + 32 - 11, top: y - 11, width: 22, height: 22, display: 'grid', placeItems: 'center', opacity: downOp }}>
              <Chevron size={18} color={M.text} />
            </div>
          </React.Fragment>
        );
      })}
      <div style={{ position: 'absolute', right: 36, top: GROUP_Y + 4 * ROW + 12, height: 30, padding: '0 14px', borderRadius: 8, background: M.button, display: 'grid', placeItems: 'center', fontSize: 14 }}>Reset to Default</div>
      <T x={30} y={476} style={{ fontSize: 12.5, color: M.text2 }}>
        Choose which sections the popover shows, their order and their style.
      </T>
    </Panel>
  );
};
