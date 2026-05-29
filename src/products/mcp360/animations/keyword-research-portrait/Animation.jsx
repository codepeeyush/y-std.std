import React, { useState, useEffect } from 'react';
import { Stage, Sprite } from '@lib/stage';
import { BrandIntroOutro } from '@shared/components/brand-intro-outro/index.jsx';
import { brand } from '../../brand.js';
import {
  ExitWipe,
  Scene_Intro,
  Scene_ChaosPain,
  Scene_ManualLoop,
  Scene_MCPChangesThings,
  Scene_AgentKeywords,
  Scene_AskMCP360,
  Scene_ParallelResearch,
  Scene_RankedResults,
  Scene_KeywordIntelligence,
} from './scenes.jsx';

const PERSIST_KEY = 'studio-mcp360-keyword-research-portrait';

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

const W = 0.85;

const T_INTRO = [0,     4.85];
const T_S1    = [4.0,   13.85];
const T_S2    = [13.0,  21.85];
const T_S3    = [21.0,  32.85];
const T_S4    = [32.0,  39.85];
const T_S5    = [39.0,  46.85];
const T_S6    = [46.0,  55.85];
const T_S7    = [55.0,  65.85];
const T_S8    = [65.0,  73.85];
const T_OUTRO = [73.0,  77.5];

const DURATION = T_OUTRO[1];

export default function KeywordResearchPortrait() {
  const qs = new URLSearchParams(window.location.search);
  const autoplay = qs.get('pause') !== '1';
  const theme = useActiveTheme(brand.defaultTheme);

  return (
    <Stage
      width={720}
      height={1280}
      duration={DURATION}
      background="radial-gradient(120% 80% at 12% 0%, var(--atmo-1) 0%, transparent 55%), radial-gradient(80% 100% at 100% 100%, var(--atmo-2) 0%, transparent 60%), var(--atmo-3)"
      persistKey={PERSIST_KEY}
      autoplay={autoplay}
    >
      <Sprite start={T_INTRO[0]} end={T_INTRO[1]}>
        <ExitWipe><Scene_Intro /></ExitWipe>
      </Sprite>

      <Sprite start={T_S1[0]} end={T_S1[1]}>
        <ExitWipe><Scene_ChaosPain /></ExitWipe>
      </Sprite>

      <Sprite start={T_S2[0]} end={T_S2[1]}>
        <ExitWipe><Scene_ManualLoop /></ExitWipe>
      </Sprite>

      <Sprite start={T_S3[0]} end={T_S3[1]}>
        <ExitWipe><Scene_MCPChangesThings /></ExitWipe>
      </Sprite>

      <Sprite start={T_S4[0]} end={T_S4[1]}>
        <ExitWipe><Scene_AgentKeywords /></ExitWipe>
      </Sprite>

      <Sprite start={T_S5[0]} end={T_S5[1]}>
        <ExitWipe><Scene_AskMCP360 /></ExitWipe>
      </Sprite>

      <Sprite start={T_S6[0]} end={T_S6[1]}>
        <ExitWipe><Scene_ParallelResearch /></ExitWipe>
      </Sprite>

      <Sprite start={T_S7[0]} end={T_S7[1]}>
        <ExitWipe><Scene_RankedResults /></ExitWipe>
      </Sprite>

      <Sprite start={T_S8[0]} end={T_S8[1]}>
        <ExitWipe><Scene_KeywordIntelligence /></ExitWipe>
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
