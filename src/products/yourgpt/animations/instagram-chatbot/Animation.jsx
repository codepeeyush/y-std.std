// Default-exported Animation — mounted by /animations/instagram-chatbot route.
// Low-fidelity scaffold: every shot is a centered placeholder card so the
// timeline structure can be scrubbed before any visual is built.
// Total runtime: 95s. Mirrors stripe-actions boilerplate.
import React from 'react';
// import { Agentation } from 'agentation';   // disabled — was rendering a dev-only floating overlay
import { Stage, Sprite } from '@lib/stage';
import {
  Scene_Intro, Scene_Outro,
  ShotA_Lockup,
  ShotB_Connect,
  ShotC_AutoReply,
  ShotD_RichTypes,
  ShotE_Waiting,
  ShotF_HumanHandoff,
  ShotG_Comments,
  ShotH_Settings,
  ShotI_Inbox,
} from './scenes.jsx';

const PERSIST_KEY = 'studio-instagram-chatbot';

export default function InstagramChatbot() {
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
        duration={95}
        background="hsl(var(--background))"
        persistKey={PERSIST_KEY}
        autoplay={autoplay}
      >
        {/* Intro — DM notification → bot reply (0 → 5) */}
        <Sprite start={0}  end={5}>   <Scene_Intro       /> </Sprite>
        {/* Brand bumper — YourGPT × Instagram lockup (5 → 9) */}
        <Sprite start={5}  end={9}>   <ShotA_Lockup      /> </Sprite>
        {/* 1-click Instagram connect via OAuth (9 → 16) */}
        <Sprite start={9}  end={16}>  <ShotB_Connect     /> </Sprite>
        {/* Reply to every DM, instantly — split screen (16 → 24) */}
        <Sprite start={16} end={24}>  <ShotC_AutoReply   /> </Sprite>
        {/* Every format Instagram supports — rapid-fire 5-cut (24 → 38) */}
        <Sprite start={24} end={38}>  <ShotD_RichTypes   /> </Sprite>
        {/* No dead air — typing indicator + interim reply (38 → 45) */}
        <Sprite start={38} end={45}>  <ShotE_Waiting     /> </Sprite>
        {/* Human handoff — bot → operator → bot resumes (45 → 55) */}
        <Sprite start={45} end={55}>  <ShotF_HumanHandoff/> </Sprite>
        {/* HERO — comment auto-reply + DM slide-in (55 → 70) */}
        <Sprite start={55} end={70}>  <ShotG_Comments    /> </Sprite>
        {/* Trigger filters — settings panel (70 → 78) */}
        <Sprite start={70} end={78}>  <ShotH_Settings    /> </Sprite>
        {/* Unified inbox — IG threads tagged (78 → 87) */}
        <Sprite start={78} end={87}>  <ShotI_Inbox       /> </Sprite>
        {/* Outro — brand stamp + yourgpt.ai (87 → 95) */}
        <Sprite start={87} end={95}>  <Scene_Outro       /> </Sprite>
      </Stage>
      {/* {import.meta.env.DEV && <Agentation />} */}
    </>
  );
}
