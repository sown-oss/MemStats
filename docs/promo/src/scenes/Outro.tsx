import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { C, FONT, MONO } from '../theme';
import { useStage } from '../stage';
import { prog, Words } from '../ui/Kit';

const CHIPS = ['macOS 14 or later', 'Apple Silicon and Intel', 'Free and open source'];

/** Icon, name, the line of the site, what it runs on and the address. */
export const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const S = useStage();
  const k = S.format === 'square' ? 0.84 : S.format === 'tall' ? 1.05 : 1;
  const step = (a: number) => ({ opacity: prog(frame, a, a + 12), transform: `translateY(${(1 - prog(frame, a, a + 12)) * 18}px)` });
  const icon = prog(frame, 2, 22);
  return (
    <AbsoluteFill style={{ fontFamily: FONT, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 60 }}>
      <div style={{ opacity: icon, transform: `scale(${0.7 + 0.3 * icon}) rotate(${(1 - icon) * -40}deg)` }}>
        <Img src={staticFile('icon.png')} style={{ width: 220 * k, height: 220 * k, filter: 'drop-shadow(0 20px 40px rgba(0,0,0,0.5))' }} />
      </div>
      <div style={{ marginTop: 18 * k, color: C.text, fontSize: 104 * k, fontWeight: 800, letterSpacing: '-0.045em', ...step(12) }}>MemStats</div>
      <div style={{ marginTop: 4 * k, color: C.text2, fontSize: 42 * k, fontWeight: 500 }}>
        <Words text="Know who is using your RAM." at={22} step={2} />
      </div>
      <div style={{ marginTop: 46 * k, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 14 * k, maxWidth: S.format === 'wide' ? 1200 : 900 }}>
        {CHIPS.map((c, i) => (
          <div key={c} style={{ padding: `${13 * k}px ${24 * k}px`, borderRadius: 999, background: C.surface2, boxShadow: `inset 0 0 0 1px ${C.border}`, color: C.text, fontSize: 25 * k, fontWeight: 600, ...step(40 + i * 4) }}>
            {c}
          </div>
        ))}
      </div>
      <div style={{ marginTop: 44 * k, ...step(60) }}>
        <span style={{ padding: `${14 * k}px ${30 * k}px`, borderRadius: 999, background: C.accent, color: '#08150e', fontFamily: MONO, fontSize: 32 * k, fontWeight: 600 }}>memstats.chungxon.dev</span>
      </div>
    </AbsoluteFill>
  );
};
