// 9:16 vertical sibling of /projects/widget-voice-attachments. Same scenes,
// re-laid-out for 1080×1920 (Reels / Shorts / TikTok). Layout adjustments
// live inside scenes.jsx — Stage dims here are the only structural change.
import React from 'react';
import { Stage, Sprite } from '@lib/stage';
import { Scene_Intro, Scene_Tagline, Scene_VoiceMessageMorph, Scene_VoiceOutro } from './scenes.jsx';

const PERSIST_KEY = 'studio-widget-voice-attachments-9x16';

export default function WidgetVoiceAttachments9x16() {
  const qs = new URLSearchParams(window.location.search);
  const qT = parseFloat(qs.get('t'));
  if (Number.isFinite(qT)) {
    try { localStorage.setItem(`${PERSIST_KEY}:t`, String(qT)); } catch {}
  }
  const autoplay = qs.get('pause') !== '1';

  // Theme is variable-driven and inherited from the studio's global
  // `data-theme` toggle (set on `<body>` / Studio root). Scenes paint
  // via `hsl(var(--background))`, `hsl(var(--card))`, etc., so flipping
  // the global toggle flips the entire reel.
  return (
    <Stage
      width={1080}
      height={1920}
      duration={29.4}
      background="hsl(var(--background))"
      persistKey={PERSIST_KEY}
      autoplay={autoplay}
    >
      {/* Intro — 0 → 1.4 (1.4s). Tighter hold on "YourGPT AI Chatbot." */}
      <Sprite start={0}    end={1.4}>  <Scene_Intro /> </Sprite>
      {/* Tagline — 1.4 → 4.4 (3s). Calm explainer card before the demo. */}
      <Sprite start={1.4}  end={4.4}>  <Scene_Tagline /> </Sprite>
      {/* Voice message morph — 4.4 → 26.4 (22s). +1s extra dictation
          hold + camera zoom on the dictation moment. */}
      <Sprite start={4.4}  end={26.4}> <Scene_VoiceMessageMorph /> </Sprite>
      {/* Outro — 26.4 → 29.4 (3s). Smash-impact brand stamp. */}
      <Sprite start={26.4} end={29.4}> <Scene_VoiceOutro /> </Sprite>
    </Stage>
  );
}
