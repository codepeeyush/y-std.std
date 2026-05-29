// Default-exported Animation — mounted by /animations/widget-voice-attachments
// route via the studio's import.meta.glob('/projects/*/Animation.jsx').
//
// Structure: 60-second timeline split into three sprites — Intro (0→4),
// MainScene (4→54) carrying the unified Controls + Widget split-screen,
// and Outro (54→60).
import React from 'react';
// import { Agentation } from 'agentation';   // disabled — was rendering a dev-only floating overlay
import { Stage, Sprite } from '@lib/stage';
import { Scene_Intro, Scene_Tagline, Scene_VoiceMessageMorph, Scene_VoiceOutro } from './scenes.jsx';

const PERSIST_KEY = 'studio-widget-voice-attachments';

export default function WidgetVoiceAttachments() {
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
      {/* {import.meta.env.DEV && <Agentation />} */}
    </>
  );
}
