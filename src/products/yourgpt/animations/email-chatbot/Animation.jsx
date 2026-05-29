// Default-exported Animation — mounted by /animations/email-chatbot route.
// Storyboard: Email AI Chatbot — low-fidelity scaffold.
//
// Every shot currently renders a centered placeholder card (badge + title +
// description) so the timeline structure can be scrubbed before any visual
// design lands. Replace the ShotPlaceholder bodies in scenes.jsx as each
// shot gets fleshed out.
import React from 'react';
// import { Agentation } from 'agentation';   // disabled — was rendering a dev-only floating overlay
import { Stage, Sprite } from '@lib/stage';
import {
  ExitWipe,
  Scene_Outro,
  ShotA_Lockup,
  ShotB_AIAddress,
  ShotC_CustomDomain,
  ShotD_AutoReply,
  ShotE_Guardrails,
  ShotF_Disclaimer,
  ShotG_Signature,
  ShotH_Attachments,
  ShotI_AutoReplies,
  ShotJ_HumanHandoff,
  ShotK_ConnectInbox,
} from './scenes.jsx';
import VaylensIntro from './vaylens-intro.jsx';

const PERSIST_KEY = 'studio-email-chatbot';

export default function EmailChatbot() {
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
        duration={43}
        background="hsl(var(--background))"
        persistKey={PERSIST_KEY}
        autoplay={autoplay}
      >
        {/* VaylensIntro — 0 → 7.30. */}
        <Sprite start={0}  end={7.30}>
          <ExitWipe><VaylensIntro /></ExitWipe>
        </Sprite>

        {/* ShotI — auto-replies + escalation cascade. Extended by 0.60 s
            so ShotI fully exits at 19.90 = vo_part4 start. 6.45 → 19.90.
            Wipe 19.05 → 19.90 (overlaps ShotK's intro). */}
        <Sprite start={6.45} end={19.90}>
          <ExitWipe><ShotI_AutoReplies /></ExitWipe>
        </Sprite>

        {/* ShotK_ConnectInbox — shifted +0.60 s so it lands fully visible
            at 19.90 = vo_part4 start ("It plugs into your existing inbox…").
            19.05 → 24.55. Wipe 23.70 → 24.55. */}
        <Sprite start={19.05} end={24.55}>
          <ExitWipe><ShotK_ConnectInbox /></ExitWipe>
        </Sprite>

        {/* ShotJ — omnichannel inbox dashboard. Shifted +0.60 s so it
            lands fully visible at 24.55 ≈ vo_part5 start (24.38).
            23.70 → 32.55. Wipe 31.70 → 32.55. */}
        <Sprite start={23.70} end={32.55}>
          <ExitWipe><ShotJ_HumanHandoff /></ExitWipe>
        </Sprite>

        {/* OUTRO — shifted +0.60 s. 31.70 → 41.70. vo_part6 lands inside
            the wipe at 31.42 — natural lead-in. */}
        <Sprite start={31.70} end={41.70}>  <ShotE_Guardrails    /> </Sprite>

        {/* Removed shots (still defined in scenes.jsx for reuse):
            ShotA_Lockup, ShotC_CustomDomain, ShotF_Disclaimer,
            ShotG_Signature, ShotH_Attachments, Scene_Outro. */}
      </Stage>
      {/* {import.meta.env.DEV && <Agentation />} */}
    </>
  );
}
