import React, { useState, useEffect } from 'react';
import { Stage, Sprite } from '@lib/stage';
import { BrandIntroOutro } from '@shared/components/brand-intro-outro/index.jsx';
import { brand } from '../../brand.js';
import {
  ExitWipe,
  Scene_Intro,
  Scene_LeadCollection,
  Scene_HiddenProblem,
  Scene_NoisyData,
  Scene_CampaignGoesOut,
  Scene_ReputationDamage,
  Scene_AIAgentEnters,
  Scene_SlowClunkyScale,
  Scene_NowImagine,
  Scene_SimpleAsk,
  Scene_TwoTools,
  Scene_VerifySingle,
  Scene_MCPValidation,
  Scene_BackendChecks,
  Scene_CleanList,
  Scene_Benefits,
} from './scenes.jsx';

const PERSIST_KEY = 'studio-mcp360-email-validator';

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

// Storyboard-aligned timing (W=0.85 overlap; total 128.5s).
//  0 – 10.8s   silence / brand intro                  → Intro              (keep)
//  10.8s  "Pulling leads from five sources…"         → LeadCollection
//  14.5s  "Problem is, you're getting noise."        → HiddenProblem
//  25.2s  "Invalid addresses, typos, domains…"       → NoisyData
//  ~29s   "…bounces start hitting SMTP logs"         → CampaignGoesOut
//  33.0s  "Hard bounces kill reputation…"            → ReputationDamage
//  36.0s  "Here is what most teams do."              → HereIsWhatTeams
//  43.1s  "Manual regex, 3rd-party, API calls…"      → AIAgentEnters (Old Way)
//  47.0s  "It is slow, clunky, doesn't scale."       → SlowClunkyScale
//  52.5s  "Now imagine your AI agent…"               → NowImagine
//  57.1s  "Connect MCP360 Email Validator to Claude."→ SimpleAsk
//  59.1s  "Your agent gets two tools."               → TwoTools
//  65.3s  "Verify email for single addresses…"       → VerifySingle
//  69.0s  "Your agent sends the email list…"         → MCPValidation (Bulk)
//  77.8s  "MCP360 hits the SMTP server, MX, risk…"   → BackendChecks
//  86.9s  "Each result gives you the address…"       → CleanList (schema)
//  95.6s  "Your agent parses, classifies, filters…"  → AgentClassifies
// 105.9s  "No separate API client, no extra infra."  → FinalOutcome
// 112.3s  "What used to require three tools…"        → OldVsNew
// 118.2s  "Faster validation, better filtering…"     → Benefits
// 124.4s  "MCP360 connects your agents…"             → Outro              (keep)

const T_INTRO       = [0,        2.08];   // brand intro (short)
const T_S1          = [1.38,    11.12];  // LeadCollection (shortened to land HiddenProblem 2s earlier)
const T_S2          = [10.42,   12.92];  // HiddenProblem — starts at 10.42s, 2.5s long
const T_NOISY       = [12.21,   19.04];  // NoisyData
const T_CAMPAIGN    = [18.33,   23.21];  // CampaignGoesOut
const T_REPUTATION  = [22.5,    30.71];  // ReputationDamage — starts at 22.5s
const T_OLDWAY      = [30.0,    37.38];  // AIAgentEnters (Old Way)
const T_SLOWCLUNKY  = [36.67,   45.71];  // SlowClunkyScale
const T_IMAGINE     = [45.0,    48.29];  // NowImagine — starts at 45s
const T_CONNECT     = [47.58,   49.96];  // SimpleAsk
const T_TWOTOOLS    = [49.25,   55.12];  // TwoTools (NEW)
const T_VERIFY      = [54.42,   58.21];  // VerifySingle (NEW)
const T_BULK        = [57.5,    65.54];  // MCPValidation (Bulk)
const T_BACKEND     = [64.83,   73.12];  // BackendChecks (NEW)
const T_SCHEMA      = [72.42,   81.54];  // CleanList (schema)
const T_BENEFITS    = [80.83,   87];     // Benefits
const T_OUTRO       = [87,   92];   // brand outro

const DURATION = 92;

export default function EmailValidator() {
  const qs = new URLSearchParams(window.location.search);
  const autoplay = qs.get('pause') !== '1';
  const theme = useActiveTheme(brand.defaultTheme);

  return (
    <Stage
      width={1920}
      height={1080}
      duration={92}
      background="radial-gradient(120% 80% at 12% 0%, var(--atmo-1) 0%, transparent 55%), radial-gradient(80% 100% at 100% 100%, var(--atmo-2) 0%, transparent 60%), var(--atmo-3)"
      persistKey={PERSIST_KEY}
      autoplay={autoplay}
    >
      <Sprite start={T_INTRO[0]}      end={T_INTRO[1]}>      <ExitWipe><Scene_Intro /></ExitWipe>                 </Sprite>
      <Sprite start={T_S1[0]}         end={T_S1[1]}>         <ExitWipe><Scene_LeadCollection /></ExitWipe>        </Sprite>
      <Sprite start={T_S2[0]}         end={T_S2[1]}>         <ExitWipe><Scene_HiddenProblem /></ExitWipe>         </Sprite>
      <Sprite start={T_NOISY[0]}      end={T_NOISY[1]}>      <ExitWipe><Scene_NoisyData /></ExitWipe>             </Sprite>
      <Sprite start={T_CAMPAIGN[0]}   end={T_CAMPAIGN[1]}>   <ExitWipe><Scene_CampaignGoesOut /></ExitWipe>       </Sprite>
      <Sprite start={T_REPUTATION[0]} end={T_REPUTATION[1]}> <ExitWipe><Scene_ReputationDamage /></ExitWipe>      </Sprite>
      <Sprite start={T_OLDWAY[0]}     end={T_OLDWAY[1]}>     <ExitWipe><Scene_AIAgentEnters /></ExitWipe>         </Sprite>
      <Sprite start={T_SLOWCLUNKY[0]} end={T_SLOWCLUNKY[1]}> <ExitWipe><Scene_SlowClunkyScale /></ExitWipe>       </Sprite>
      <Sprite start={T_IMAGINE[0]}    end={T_IMAGINE[1]}>    <ExitWipe><Scene_NowImagine /></ExitWipe>            </Sprite>
      <Sprite start={T_CONNECT[0]}    end={T_CONNECT[1]}>    <ExitWipe><Scene_SimpleAsk /></ExitWipe>             </Sprite>
      <Sprite start={T_TWOTOOLS[0]}   end={T_TWOTOOLS[1]}>   <ExitWipe><Scene_TwoTools /></ExitWipe>              </Sprite>
      <Sprite start={T_VERIFY[0]}     end={T_VERIFY[1]}>     <ExitWipe><Scene_VerifySingle /></ExitWipe>          </Sprite>
      <Sprite start={T_BULK[0]}       end={T_BULK[1]}>       <ExitWipe><Scene_MCPValidation /></ExitWipe>         </Sprite>
      <Sprite start={T_BACKEND[0]}    end={T_BACKEND[1]}>    <ExitWipe><Scene_BackendChecks /></ExitWipe>         </Sprite>
      <Sprite start={T_SCHEMA[0]}     end={T_SCHEMA[1]}>     <ExitWipe><Scene_CleanList /></ExitWipe>             </Sprite>
      <Sprite start={T_BENEFITS[0]}   end={T_BENEFITS[1]}>   <ExitWipe><Scene_Benefits /></ExitWipe>              </Sprite>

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
