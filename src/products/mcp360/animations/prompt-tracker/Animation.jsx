import React, { useState, useEffect } from 'react';
import { Stage, Sprite } from '@lib/stage';
import { BrandIntroOutro } from '@shared/components/brand-intro-outro/index.jsx';
import { brand } from '../../brand.js';
import {
  ExitWipe,
  Scene_Intro,
  Scene_Problem,
  Scene_ManualPain,
  Scene_AskMCP360,
  Scene_Demo,
  Scene_ParallelExec,
  Scene_ResponseEval,
  Scene_Ranking,
  Scene_BeforeAfter,
} from './scenes.jsx';

const PERSIST_KEY = 'studio-mcp360-prompt-tracker';

function useActiveTheme(fallback = 'light') {
  const [theme, setTheme] = useState(() => {
    if (typeof document === 'undefined') return fallback;
    const v = document.querySelector('.theme[data-theme]')?.getAttribute('data-theme');
    return v === 'dark' || v === 'light' ? v : fallback;
  });
  useEffect(() => {
    const read = () => {
      const v = document.querySelector('.theme[data-theme]')?.getAttribute('data-theme');
      setTheme(v === 'dark' || v === 'light' ? v : fallback);
    };
    window.addEventListener('storage', read);
    const root = document.querySelector('.theme[data-theme]');
    const obs = root ? new MutationObserver(read) : null;
    obs?.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return () => {
      window.removeEventListener('storage', read);
      obs?.disconnect();
    };
  }, [fallback]);
  return theme;
}

// ── Scene timing ──────────────────────────────────────────────────────────
// Each content scene = N seconds of content + 0.85 s ExitWipe tail.
// Next scene starts 0.85 s before current ends (wipe overlap).

const W = 0.85;

const T_INTRO = [0,     4.85];  // 4 s intro
const T_S1    = [4.0,   8.85];  // 4 s — Problem
const T_S2    = [8.0,   16.85]; // 8 s — ManualPain
const T_S3    = [16.0,  23.85]; // 7 s — AskMCP360
const T_DEMO  = [23.0,  43.85]; // 20 s — PT_demo_speedup.mp4 (19.57 s; 0–8s @1x, 8s→end @1.5x)
const T_S4    = [43.0,  49.85]; // 6 s — ParallelExec
const T_S5    = [49.0,  53.85]; // 4 s — ResponseEval
const T_S6    = [53.0,  57.85]; // 4 s — Ranking
const T_S7    = [57.0,  61.85]; // 4 s — BeforeAfter
const T_OUTRO = [61.0,  65.5];  // 4.5 s brand outro

const DURATION = T_OUTRO[1]; // 65.5 s

export default function PromptTracker() {
  const qs = new URLSearchParams(window.location.search);
  const autoplay = qs.get('pause') !== '1';
  const theme = useActiveTheme(brand.defaultTheme);

  return (
    <Stage
      width={1920}
      height={1080}
      duration={DURATION}
      // Match the canvas-atmosphere applied inside every scene so any
      // momentary render gap during a scene transition reads as the same
      // background instead of flashing pure white.
      background="radial-gradient(120% 80% at 12% 0%, var(--atmo-1) 0%, transparent 55%), radial-gradient(80% 100% at 100% 100%, var(--atmo-2) 0%, transparent 60%), var(--atmo-3)"
      persistKey={PERSIST_KEY}
      autoplay={autoplay}
    >
      <Sprite start={T_INTRO[0]} end={T_INTRO[1]}>
        <ExitWipe><Scene_Intro /></ExitWipe>
      </Sprite>

      <Sprite start={T_S1[0]} end={T_S1[1]}>
        <ExitWipe><Scene_Problem /></ExitWipe>
      </Sprite>

      <Sprite start={T_S2[0]} end={T_S2[1]}>
        <ExitWipe><Scene_ManualPain /></ExitWipe>
      </Sprite>

      <Sprite start={T_S3[0]} end={T_S3[1]}>
        <ExitWipe><Scene_AskMCP360 /></ExitWipe>
      </Sprite>

      {/* ── Tool demo video — full-bleed, no frame ─────────────────────── */}
      <Sprite start={T_DEMO[0]} end={T_DEMO[1]}>
        <ExitWipe><Scene_Demo /></ExitWipe>
      </Sprite>

      <Sprite start={T_S4[0]} end={T_S4[1]}>
        <ExitWipe><Scene_ParallelExec /></ExitWipe>
      </Sprite>

      <Sprite start={T_S5[0]} end={T_S5[1]}>
        <ExitWipe><Scene_ResponseEval /></ExitWipe>
      </Sprite>

      <Sprite start={T_S6[0]} end={T_S6[1]}>
        <ExitWipe><Scene_Ranking /></ExitWipe>
      </Sprite>

      <Sprite start={T_S7[0]} end={T_S7[1]}>
        <ExitWipe><Scene_BeforeAfter /></ExitWipe>
      </Sprite>

      <Sprite start={T_OUTRO[0]} end={T_OUTRO[1]}>
        <BrandIntroOutro
          variant="outro-1"
          name={brand.name}
          url={brand.url}
          logo={brand.logoMark}
          logoBoxed={brand.logoBoxed !== false}
          primary={brand.colors.brandPurple}
          theme={theme}
        />
      </Sprite>
    </Stage>
  );
}
