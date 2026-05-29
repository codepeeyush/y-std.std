// 9:16 vertical sibling of /products/yourgpt/animations/email-chatbot.
// Same scenes, same VO clock — re-laid-out for 1080×1920 (Reels / Shorts /
// TikTok). Layout adjustments live inside scenes.jsx, panels.jsx and
// vaylens-intro.jsx; Stage dims here are the only structural change.
import React from 'react';
import { Stage, Sprite } from '@lib/stage';
import {
  ExitWipe,
  ShotE_Guardrails,
  ShotI_AutoReplies,
  ShotJ_HumanHandoff,
  ShotK_ConnectInbox,
} from './scenes.jsx';
import VaylensIntro from './vaylens-intro.jsx';

const PERSIST_KEY = 'studio-email-chatbot-9x16';

export default function EmailChatbot9x16() {
  const qs = new URLSearchParams(window.location.search);
  const qT = parseFloat(qs.get('t'));
  if (Number.isFinite(qT)) {
    try { localStorage.setItem(`${PERSIST_KEY}:t`, String(qT)); } catch {}
  }
  const autoplay = qs.get('pause') !== '1';

  // Sprite boundaries identical to the 16:9 sibling — VO is the master
  // clock and drives both versions, so beats must not drift.
  return (
    <Stage
      width={1080}
      height={1920}
      duration={43}
      background="hsl(var(--background))"
      persistKey={PERSIST_KEY}
      autoplay={autoplay}
    >
      <Sprite start={0}      end={7.30}>  <ExitWipe><VaylensIntro       /></ExitWipe> </Sprite>
      <Sprite start={6.45}   end={19.90}> <ExitWipe><ShotI_AutoReplies  /></ExitWipe> </Sprite>
      <Sprite start={19.05}  end={24.55}> <ExitWipe><ShotK_ConnectInbox /></ExitWipe> </Sprite>
      <Sprite start={23.70}  end={32.55}> <ExitWipe><ShotJ_HumanHandoff /></ExitWipe> </Sprite>
      <Sprite start={31.70}  end={41.70}>           <ShotE_Guardrails  />            </Sprite>
    </Stage>
  );
}
