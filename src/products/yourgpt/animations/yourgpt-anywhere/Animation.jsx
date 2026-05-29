// yourgpt-anywhere — "YourGPT works anywhere" device-morph showcase.
// One shell morphs MacBook → iPhone → Apple Watch with chrome details
// cross-fading on top. Beats live in scenes.jsx (BEATS).
import React from 'react';
import { Stage, Sprite } from '@lib/stage';
import { Scene_DeviceMorph, BEATS } from './scenes.jsx';

const PERSIST_KEY = 'studio-yourgpt-anywhere';

export default function YourGPTAnywhere() {
  const qs = new URLSearchParams(window.location.search);
  const qT = parseFloat(qs.get('t'));
  if (Number.isFinite(qT)) {
    try { localStorage.setItem(`${PERSIST_KEY}:t`, String(qT)); } catch {}
  }
  const autoplay = qs.get('pause') !== '1';

  return (
    <Stage
      width={1920}
      height={1080}
      duration={BEATS.end}
      background="#f6f4ef"
      persistKey={PERSIST_KEY}
      autoplay={autoplay}
    >
      <Sprite start={0} end={BEATS.end}>
        <Scene_DeviceMorph />
      </Sprite>
    </Stage>
  );
}
