// Default-exported Animation — mounted by /animations/team-roles route.
// Wires the storyboard beats into a Stage timeline. Total runtime ≈ 70s.
import React from 'react';
// import { Agentation } from 'agentation';   // disabled — was rendering a dev-only floating overlay
import { Stage, Sprite } from '@lib/stage';
import {
  Scene_Intro, Scene_Outro,
  ShotB_TitleCard,
  ShotC_AlexView, ShotD_JordanView,
  ShotE_TwoLevels, ShotF_CustomRole,
  ShotG_PerProject, ShotH_AuditLog,
  ShotI_FinalMembers,
} from './scenes.jsx';

const PERSIST_KEY = 'studio-team-roles';

export default function TeamRoles() {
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
        {/* Intro — 0 → 5 */}
        <Sprite start={0}  end={5}>   <Scene_Intro       /> </Sprite>
        {/* Member roles title card — 5 → 9 */}
        <Sprite start={5}  end={9}>   <ShotB_TitleCard   /> </Sprite>
        {/* Alex's view — 9 → 14 */}
        <Sprite start={9}  end={14}>  <ShotC_AlexView    /> </Sprite>
        {/* Jordan's view — 14 → 19 */}
        <Sprite start={14} end={19}>  <ShotD_JordanView  /> </Sprite>
        {/* Two levels of roles — 19 → 25 */}
        <Sprite start={19} end={25}>  <ShotE_TwoLevels   /> </Sprite>
        {/* Custom role builder (hero) — 25 → 38 (13s; most screen time) */}
        <Sprite start={25} end={38}>  <ShotF_CustomRole  /> </Sprite>
        {/* Per-project independence — 38 → 44 */}
        <Sprite start={38} end={44}>  <ShotG_PerProject  /> </Sprite>
        {/* Audit log — 44 → 49 */}
        <Sprite start={44} end={49}>  <ShotH_AuditLog    /> </Sprite>
        {/* Final member list — 49 → 58 */}
        <Sprite start={49} end={58}>  <ShotI_FinalMembers/> </Sprite>
        {/* Outro (smash) — 58 → 62 */}
        <Sprite start={58} end={62}>  <Scene_Outro       /> </Sprite>
      </Stage>
      {/* {import.meta.env.DEV && <Agentation />} */}
    </>
  );
}
