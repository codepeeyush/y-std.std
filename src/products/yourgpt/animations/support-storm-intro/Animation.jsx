// Draft animation — Replit-style "problem storm" intro adapted for
// YourGPT customer-support context. Uses the reusable @lib/storm-intro
// component. Drop a real video into `videoSrc` once one is available;
// without a video the component falls back to a moody radial gradient.

import React from 'react';
// import { Agentation } from 'agentation';   // disabled — was rendering a dev-only floating overlay
import { Stage, Sprite } from '@lib/stage';
import { StormIntro } from '@shared/components/storm-intro';
import yourgptLogoUrl from '@product/yourgpt/assets/yourgpt-chatbot-symbol-logo.svg';
import stormBackdropUrl from './storm-backdrop.mp4';

const PERSIST_KEY = 'studio-support-storm-intro';

// Sample notification feed — short, complaint-flavoured messages.
// Trimmed to 5 so the bubbles don't crowd / overlap on the curated
// slot ladder defined inside the StormIntro component.
//   kind: 'mail'    → blue Mail-app glyph (envelope)
//   kind: 'message' → green Messages-app glyph (chat bubble)
const NOTIFICATIONS = [
  { kind: 'message', sender: 'Andy Kurt', text: 'Hey, Yor app is broken??' },
  { kind: 'mail',    sender: 'Sam',       text: 'Is your site down??' },
  { kind: 'message', sender: 'Jordan',    text: 'Hey, OrderFlow is broken?? 😭' },
  { kind: 'message', sender: 'Alex',      text: 'Getting errors on the app' },
  { kind: 'mail',    sender: 'support@orderflow.app', text: "Customer complaint: Can't complete c…" },
];

export default function SupportStormIntro() {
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
        duration={20}
        background="#000"
        persistKey={PERSIST_KEY}
        autoplay={autoplay}
      >
        <Sprite start={0} end={20}>
          <StormIntro
            videoSrc={stormBackdropUrl}
            // brand chyron intentionally omitted — start clean, just
            // the video plays until the notifications begin to land.
            notifications={NOTIFICATIONS}
            beats={{
              notifyFrom:     3.00,                // first notification at the 3s mark
              notifyStagger:  0.50,
              notifyOut:     10.00,                // notifications clear before the 12s scene-change
              punchTop:      12.40,                // lands right after she "goes home"
              punchBot:      14.10,
            }}
            punchlineTop="A customer asked at 11:42 PM."
            punchlineBottom="You replied at 9:05 AM. The next day."
          />
        </Sprite>
      </Stage>
      {/* {import.meta.env.DEV && <Agentation />} */}
    </>
  );
}
