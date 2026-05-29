// Default-exported Animation — mounted by /animations/whatsapp-chatbot route.
// Storyboard: Low-fidelity scaffold. Every shot is a centered placeholder card
// (badge + title + description) so the timeline can be scrubbed before any
// visual is built. Mirrors the architecture of stripe-actions.
import React from 'react';
// import { Agentation } from 'agentation';   // disabled — was rendering a dev-only floating overlay
import { Stage, Sprite } from '@lib/stage';
import {
  Scene_Intro,
  Scene_Outro,
  ShotA_Lockup,
  ShotImageMorph,
  ShotD_RichTypes,
  ShotE_Templates,
  ShotH_Inbox,
} from './scenes.jsx';

const PERSIST_KEY = 'studio-whatsapp-chatbot';

export default function WhatsappChatbot() {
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
        duration={57}
        background="hsl(var(--background))"
        persistKey={PERSIST_KEY}
        autoplay={autoplay}
      >
        {/* Intro — title + tagline (IntroOutro family) — 0 → 5 */}
        <Sprite start={0}  end={5}>   <Scene_Intro      /> </Sprite>
        {/* YourGPT × WhatsApp brand bumper — green wipe — 5 → 9 */}
        <Sprite start={5}  end={9}>   <ShotA_Lockup     /> </Sprite>
        {/* Cinematic morph — WA tile → camera dot → arcs into customer
            image bubble → bot reply unfolds. Lands us inside a real
            WhatsApp chat. — 9 → 15 */}
        <Sprite start={9}  end={15}>  <ShotImageMorph   /> </Sprite>
        {/* Rich message types — image + carousel wheel — 15 → 29 */}
        <Sprite start={15} end={29}>  <ShotD_RichTypes  /> </Sprite>
        {/* Message templates — pre-approved → sent → delivered ✓✓ — 29 → 37 */}
        <Sprite start={29} end={37}>  <ShotE_Templates  /> </Sprite>
        {/* Conversations inbox — WA-tagged threads — 37 → 47 */}
        <Sprite start={37} end={47}>  <ShotH_Inbox      /> </Sprite>
        {/* Outro — YourGPT brand stamp (IntroOutro outro3) — 47 → 57 */}
        <Sprite start={47} end={57}>  <Scene_Outro      /> </Sprite>
      </Stage>
      {/* {import.meta.env.DEV && <Agentation />} */}
    </>
  );
}
