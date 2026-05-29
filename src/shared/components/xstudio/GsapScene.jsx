// Bridges GSAP-timeline-driven xstudio components (BarChart, SlotMachineRoll,
// TerminalSimulator, ToastCard) into the Stage/Sprite/useTime system.
//
// These components accept an optional `tl` (gsap.Timeline) prop. When given,
// they slot their tweens into that timeline at offset `at`. The timeline is
// kept paused; we seek it from useSprite().localTime each render — React owns
// time, GSAP just renders frames.
//
// Usage:
//   <Sprite start={5} end={15}>
//     <GsapScene>
//       {(tl) => <BarChart data={[42, 78, 55]} tl={tl} at={0} />}
//     </GsapScene>
//   </Sprite>
//
// Multiple GSAP children can share the same parent timeline:
//   <GsapScene>
//     {(tl) => <>
//       <BarChart data={...} tl={tl} at={0} />
//       <ToastCard title="Done" tl={tl} at={2} />
//     </>}
//   </GsapScene>

import React, { useEffect, useLayoutEffect, useMemo } from 'react';
import { gsap } from 'gsap';
import { useSprite } from '@lib/stage';

export function GsapScene({ children }) {
  const { localTime } = useSprite();
  const tl = useMemo(() => gsap.timeline({ paused: true }), []);

  useLayoutEffect(() => {
    if (!tl) return;
    const dur = tl.duration() || 0;
    const t = Math.max(0, dur > 0 ? Math.min(localTime, dur) : localTime);
    try { tl.seek(t, false); } catch {}
  });

  useEffect(() => () => { try { tl.kill(); } catch {} }, [tl]);

  return typeof children === 'function' ? children(tl) : children;
}
