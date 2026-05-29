// Default-exported Animation — mounted by /animations/payment-integrations route.
// Storyboard: Sequence Variant B — Modular Problem to Resolution.
//
// Built on top of the stripe-actions piece. Brand-agnostic scenes
// (Scene_Intro, Scene_Outro, Scene_BillingReveal, Shot1_TicketsVsChat)
// are imported from stripe-actions so they stay in sync. Partner-specific
// scenes (lockup, chat scenarios, action catalog, queries showcase,
// all-handled headline) live in this folder and are intended to be
// customized for the multi-provider payment integration story.
import React from 'react';
// import { Agentation } from 'agentation';   // disabled — was rendering a dev-only floating overlay
import { Stage, Sprite } from '@lib/stage';
import {
  Scene_Intro,
  Scene_Outro,
  Scene_BillingReveal,
  Shot1_TicketsVsChat,
} from '../stripe-actions/scenes.jsx';
import {
  Scene_QueriesShowcase,
  Scene_AllHandled,
  Shot2_PaymentLockups,
  Shot3_ChatActions,
  Shot6_ActionCatalog,
} from './scenes.jsx';

const PERSIST_KEY = 'studio-payment-integrations';

export default function PaymentIntegrations() {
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
        duration={67}
        background="hsl(var(--background))"
        persistKey={PERSIST_KEY}
        autoplay={autoplay}
      >
        {/* Intro — 0 → 4 */}
        <Sprite start={0}  end={4}>   <Scene_Intro             /> </Sprite>

        {/* Shot 1 — combined: headline lands → floating queries fly in →
            queries absorbed into 3 growing category stacks (our identity) */}
        <Sprite start={4}  end={13}>  <Shot1_TicketsVsChat     /> </Sprite>

        {/* Multi-partner lockup — Stripe lands first (purple sweep L→R),
            then Paddle / Razorpay / Custom each wipe up from the bottom
            on their own brand bg, then a synchronized L→R exit clears the
            canvas. 13 → 22 */}
        <Sprite start={13} end={22}>  <Shot2_PaymentLockups    /> </Sprite>
        {/* Chat actions sequence — partner-specific scenarios. 22 → 43 */}
        <Sprite start={22} end={43}>  <Shot3_ChatActions       /> </Sprite>
        {/* Hero category cards → arrows converge → bot bubble lands — 43 → 51 */}
        <Sprite start={43} end={51}>  <Shot6_ActionCatalog     /> </Sprite>
        {/* Outro Pre — scattered composer gallery: 5 pills land at their
            own canvas positions, type their question, and each send button
            morphs into a green check before the next pill starts (51 → 56) */}
        <Sprite start={51} end={56}>  <Scene_QueriesShowcase   /> </Sprite>
        {/* Outro Headline — partner-specific copy lifted in via SplitText
            chars (56 → 59) */}
        <Sprite start={56} end={59}>  <Scene_AllHandled        /> </Sprite>
        {/* Billing reveal — succeeds the callout. "Billing" lands huge,
            scales down into a sentence (Billing management, simple.) +
            subtitle (With YourGPT AI Chatbot.) — 59 → 63 */}
        <Sprite start={59} end={63}>  <Scene_BillingReveal     /> </Sprite>
        {/* Outro brand stamp — 63 → 67 */}
        <Sprite start={63} end={67}>  <Scene_Outro             /> </Sprite>
      </Stage>
      {/* {import.meta.env.DEV && <Agentation />} */}
    </>
  );
}
