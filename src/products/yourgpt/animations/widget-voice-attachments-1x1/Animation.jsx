// 1:1 square sibling of /products/yourgpt/animations/widget-voice-attachments.
// Same scenes + same VO clock, re-laid-out for 1080×1080 (Twitter / X
// in-feed video — square dominates the mobile feed, no crop on either
// orientation). Layout adjustments live inside scenes.jsx; Stage dims
// here are the only structural change.
import React from 'react';
import { Stage, Sprite } from '@lib/stage';
import { Scene_Intro, Scene_Tagline, Scene_VoiceMessageMorph, Scene_VoiceOutro } from './scenes.jsx';

const PERSIST_KEY = 'studio-widget-voice-attachments-1x1';

export default function WidgetVoiceAttachments1x1() {
  const qs = new URLSearchParams(window.location.search);
  const qT = parseFloat(qs.get('t'));
  if (Number.isFinite(qT)) {
    try { localStorage.setItem(`${PERSIST_KEY}:t`, String(qT)); } catch {}
  }
  const autoplay = qs.get('pause') !== '1';

  return (
    <Stage
      width={1080}
      height={1080}
      duration={29.4}
      background="hsl(var(--background))"
      persistKey={PERSIST_KEY}
      autoplay={autoplay}
    >
      <Sprite start={0}    end={1.4}>  <Scene_Intro /> </Sprite>
      <Sprite start={1.4}  end={4.4}>  <Scene_Tagline /> </Sprite>
      <Sprite start={4.4}  end={26.4}> <Scene_VoiceMessageMorph /> </Sprite>
      <Sprite start={26.4} end={29.4}> <Scene_VoiceOutro /> </Sprite>
    </Stage>
  );
}
