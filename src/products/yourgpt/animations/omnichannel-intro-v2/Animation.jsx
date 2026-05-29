// Variant intro — keeps "Introducing YourGPT" clean (no inline logos),
// then a second screen "Omnichannel" where the platform logos punch in
// using the same easing language as the original intro.
// Sibling to /projects/omnichannel-overview — does not modify it.
import React from 'react';
import { Stage, Sprite } from '@lib/stage';
import {
  Scene_IntroducingYourGPT,
  Scene_OmnichannelLogos,
  Scene_WhatsAppMessageMorph,
  Scene_OmnichannelCarousel,
  OMNICHANNEL_CAROUSEL_DUR,
} from './scenes.jsx';

const PERSIST_KEY = 'studio-omnichannel-intro-v2';

export default function OmnichannelIntroV2() {
  const qs = new URLSearchParams(window.location.search);
  const qT = parseFloat(qs.get('t'));
  if (Number.isFinite(qT)) {
    try { localStorage.setItem(`${PERSIST_KEY}:t`, String(qT)); } catch {}
  }
  const autoplay = qs.get('pause') !== '1';

  const WA_START       = 5.0;                                 // tightened from 7.5 — Scene_OmnichannelLogos was holding too long
  const WA_END         = WA_START + 6.0;                      // 6s WhatsApp morph (unchanged duration)
  const CAROUSEL_START = WA_END;
  const CAROUSEL_END   = CAROUSEL_START + OMNICHANNEL_CAROUSEL_DUR;

  return (
    <Stage
      width={1920}
      height={1080}
      duration={CAROUSEL_END}
      background="hsl(var(--background))"
      persistKey={PERSIST_KEY}
      autoplay={autoplay}
    >
      {/* "Introducing" then "YourGPT" — scaleY squish handoff. 0 → 1.25 */}
      <Sprite start={0}    end={1.25}> <Scene_IntroducingYourGPT /> </Sprite>
      {/* "Omnichannel" + logos punch in, then row pushes UP and
          "Support AI Agents" expands below — single screen. 1.25 → 7.5 */}
      <Sprite start={1.25} end={7.5}>  <Scene_OmnichannelLogos   /> </Sprite>
      {/* WhatsApp — full original morph: tile → red badge ping → click →
          dot traces measured arc → green bubble forms at chat-right →
          bot reply springs in. The hero scene of the demo. */}
      <Sprite start={WA_START} end={WA_END}>
        <Scene_WhatsAppMessageMorph />
      </Sprite>
      {/* Carousel for the rest — Telegram (audio) → Instagram → Slack →
          Email. Header (logo + name) at top center swaps with squish flip;
          chat content drops out; bg lerps per-channel. Outro logos + finale. */}
      <Sprite start={CAROUSEL_START} end={CAROUSEL_END}>
        <Scene_OmnichannelCarousel />
      </Sprite>
    </Stage>
  );
}
