// Default-exported Animation — mounted by /animations/third-party-apps route.
// Storyboard: Variant A — Direct Feature Flow.
// See plans/studio/third-party-apps/third-party-apps-2.png for the source
// sketch; each Sprite below maps 1:1 to a panel in that storyboard.
import React from 'react';
// import { Agentation } from 'agentation';   // disabled — was rendering a dev-only floating overlay
import { Stage, Sprite } from '@lib/stage';
import {
  Scene_Intro,
  Scene_ProblemIntro,
  Scene_FeatureIntro,
  Scene_AppGrid,
  Scene_BookAppointment,
  Scene_TriggerCascade,
  Scene_NoCodeBuilder,
  Scene_Result,
  Scene_Outro,
} from './scenes.jsx';

const PERSIST_KEY = 'studio-third-party-apps';

export default function ThirdPartyApps() {
  const qs = new URLSearchParams(window.location.search);
  const qT = parseFloat(qs.get('t'));
  if (Number.isFinite(qT)) {
    try { localStorage.setItem(`${PERSIST_KEY}:t`, String(qT)); } catch {}
  }
  const autoplay = qs.get('pause') !== '1';

  return (
    <>
      <Stage
        width={1920}
        height={1080}
        duration={62}
        background="hsl(var(--background))"
        persistKey={PERSIST_KEY}
        autoplay={autoplay}
      >
        {/* Intro card — "Connect every app." (0 → 4) */}
        <Sprite start={0}  end={4}>   <Scene_Intro          /> </Sprite>
        {/* Panel 1 — chat fails, red lock+X overlay (4 → 9) */}
        <Sprite start={4}  end={9}>   <Scene_ProblemIntro   /> </Sprite>
        {/* Panel 2 — Gmail + HubSpot pulled into the YourGPT Studio mark (9 → 15) */}
        <Sprite start={9}  end={15}>  <Scene_FeatureIntro   /> </Sprite>
        {/* Panel 3 — 50+ apps grid stagger (15 → 22) */}
        <Sprite start={15} end={22}>  <Scene_AppGrid        /> </Sprite>
        {/* Panel 4 — Calendly slots get picked inside chat (22 → 32) */}
        <Sprite start={22} end={32}>  <Scene_BookAppointment/> </Sprite>
        {/* Panel 5 — one message fans out across HubSpot · Gmail · Slack (32 → 41) */}
        <Sprite start={32} end={41}>  <Scene_TriggerCascade /> </Sprite>
        {/* Panel 6 — drag a Stripe action onto the no-code canvas (41 → 50) */}
        <Sprite start={41} end={50}>  <Scene_NoCodeBuilder  /> </Sprite>
        {/* Panel 7 — original chat reopens, green checks stack (50 → 58) */}
        <Sprite start={50} end={58}>  <Scene_Result         /> </Sprite>
        {/* Outro — yourgpt.ai brand stamp (58 → 62) */}
        <Sprite start={58} end={62}>  <Scene_Outro          /> </Sprite>
      </Stage>
      {/* {import.meta.env.DEV && <Agentation />} */}
    </>
  );
}
