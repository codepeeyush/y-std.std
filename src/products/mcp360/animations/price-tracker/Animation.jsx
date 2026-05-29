import React, { useState, useEffect } from 'react';
import { Stage, Sprite } from '@lib/stage';
import { BrandIntroOutro } from '@shared/components/brand-intro-outro/index.jsx';
import { brand } from '../../brand.js';
import {
  ExitWipe,
  Scene_Intro,
  Scene_SalesDrop,
  Scene_PricingIssue,
  Scene_ManualCheck,
  Scene_OutdatedData,
  Scene_AskAI,
  Scene_ParallelSearch,
  Scene_Results,
  Scene_ReviewDecide,
} from './scenes.jsx';

const PERSIST_KEY = 'studio-mcp360-price-tracker';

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

// ── Scene timing ──────────────────────────────────────────────────────────────
// Each scene = N seconds content + 0.85 s ExitWipe tail.
// Next scene starts 0.85 s before current ends (wipe overlap).

const W = 0.85;

const T_INTRO = [0,     4.85];   //  4 s — brand intro
const T_S1    = [4.0,   9.85];   //  5 s — SalesDrop
const T_S2    = [9.0,   15.85];  //  6 s — PricingIssue
const T_S3    = [15.0,  22.85];  //  7 s — ManualCheck
const T_S4    = [22.0,  28.85];  //  6 s — OutdatedData
const T_S5    = [28.0,  35.85];  //  7 s — AskAI
const T_S6    = [35.0,  43.85];  //  8 s — ParallelSearch
const T_S7    = [43.0,  50.85];  //  7 s — Results
const T_S8    = [50.0,  55.85];  //  5 s — ReviewDecide
const T_OUTRO = [55.0,  59.5];   //  4.5 s brand outro

const DURATION = T_OUTRO[1]; // 59.5 s

export default function PriceTracker() {
  const qs = new URLSearchParams(window.location.search);
  const autoplay = qs.get('pause') !== '1';
  const theme = useActiveTheme(brand.defaultTheme);

  return (
    <Stage
      width={1920}
      height={1080}
      duration={DURATION}
      background="radial-gradient(120% 80% at 12% 0%, var(--atmo-1) 0%, transparent 55%), radial-gradient(80% 100% at 100% 100%, var(--atmo-2) 0%, transparent 60%), var(--atmo-3)"
      persistKey={PERSIST_KEY}
      autoplay={autoplay}
    >
      <Sprite start={T_INTRO[0]} end={T_INTRO[1]}>
        <ExitWipe><Scene_Intro /></ExitWipe>
      </Sprite>

      <Sprite start={T_S1[0]} end={T_S1[1]}>
        <ExitWipe><Scene_SalesDrop /></ExitWipe>
      </Sprite>

      <Sprite start={T_S2[0]} end={T_S2[1]}>
        <ExitWipe><Scene_PricingIssue /></ExitWipe>
      </Sprite>

      <Sprite start={T_S3[0]} end={T_S3[1]}>
        <ExitWipe><Scene_ManualCheck /></ExitWipe>
      </Sprite>

      <Sprite start={T_S4[0]} end={T_S4[1]}>
        <ExitWipe><Scene_OutdatedData /></ExitWipe>
      </Sprite>

      <Sprite start={T_S5[0]} end={T_S5[1]}>
        <ExitWipe><Scene_AskAI /></ExitWipe>
      </Sprite>

      <Sprite start={T_S6[0]} end={T_S6[1]}>
        <ExitWipe><Scene_ParallelSearch /></ExitWipe>
      </Sprite>

      <Sprite start={T_S7[0]} end={T_S7[1]}>
        <ExitWipe><Scene_Results /></ExitWipe>
      </Sprite>

      <Sprite start={T_S8[0]} end={T_S8[1]}>
        <ExitWipe><Scene_ReviewDecide /></ExitWipe>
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
