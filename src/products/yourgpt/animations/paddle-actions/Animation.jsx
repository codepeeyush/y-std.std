// Default-exported Animation — mounted by /animations/paddle-actions route.
// Storyboard: Sequence Variant B — Modular Problem to Resolution.
//
// Mirrors the stripe-actions piece in structure; the partner-specific
// content (lockup, chat scenarios, hero card set, action catalog) is what
// changes. The competitor-parity floating-chaos panel reference still
// lives in `@lib/competitor-refs/floating-chaos`.
import React from 'react';
// import { Agentation } from 'agentation';   // disabled — was rendering a dev-only floating overlay
import { Stage, Sprite } from '@lib/stage';
import {
  Scene_Intro, Scene_Outro,
  Scene_QueriesShowcase,
  Scene_AllHandled,
  Scene_BillingReveal,
  Shot1_TicketsVsChat,
  Shot2_PaddleLockup,
  Shot3_ChatActions,
  Shot6_ActionCatalog,
} from './scenes.jsx';

const PERSIST_KEY = 'studio-paddle-actions';

export default function PaddleActions() {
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
        duration={62}
        background="hsl(var(--background))"
        persistKey={PERSIST_KEY}
        autoplay={autoplay}
      >
        {/* Intro — 0 → 4 */}
        <Sprite start={0}  end={4}>   <Scene_Intro             /> </Sprite>

        {/* Shot 1 — combined: headline lands → floating queries fly in →
            queries absorbed into 3 growing category stacks (our identity) */}
        <Sprite start={4}  end={13}>  <Shot1_TicketsVsChat     /> </Sprite>

        {/* YourGPT × Paddle lockup — 13 → 17 */}
        <Sprite start={13} end={17}>  <Shot2_PaddleLockup      /> </Sprite>
        {/* Chat actions sequence — three Paddle beats: pause offer (hero),
            status check, resume. Each scenario fades+blurs into a ghost
            backdrop as the next stacks on top. 17 → 38 */}
        <Sprite start={17} end={38}>  <Shot3_ChatActions       /> </Sprite>
        {/* Hero category cards: Manage / Pause / Resume / Invoices
            → arrows converge → bot bubble lands — 38 → 46 */}
        <Sprite start={38} end={46}>  <Shot6_ActionCatalog     /> </Sprite>
        {/* Outro Pre — scattered composer gallery: 5 pills land at their
            own canvas positions, type their question, and each send button
            morphs into a green check before the next pill starts (46 → 51) */}
        <Sprite start={46} end={51}>  <Scene_QueriesShowcase   /> </Sprite>
        {/* Outro Headline — "Every Paddle action, handled in chat."
            Two lines lifted in via SplitText chars (51 → 54) */}
        <Sprite start={51} end={54}>  <Scene_AllHandled        /> </Sprite>
        {/* Billing reveal — succeeds the callout. "Billing" lands huge,
            scales down into a sentence (Billing management, simple.) +
            subtitle (With YourGPT AI Chatbot.) — 54 → 58 */}
        <Sprite start={54} end={58}>  <Scene_BillingReveal     /> </Sprite>
        {/* Outro brand stamp — 58 → 62 */}
        <Sprite start={58} end={62}>  <Scene_Outro             /> </Sprite>
      </Stage>
      {/* {import.meta.env.DEV && <Agentation />} */}
    </>
  );
}
