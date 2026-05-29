// Default-exported Animation — mounted by /animations/stripe-actions route.
// Storyboard: Sequence Variant B — Modular Problem to Resolution.
//
// The competitor-parity floating-chaos panel that used to live alongside
// Shot 1 has been moved to `@lib/competitor-refs/floating-chaos` for future
// reference. Drop it back onto the timeline if you ever need an A/B beat.
import React from 'react';
// import { Agentation } from 'agentation';   // disabled — was rendering a dev-only floating overlay
import { Stage, Sprite } from '@lib/stage';
import {
  Scene_Outro,
  Scene_QueriesShowcase,
  Scene_BillingReveal,
  Shot1_TicketsVsChat,
  Shot2_StripeLockup,
  Shot3_ChatActions,
  Shot6_ActionCatalog,
} from './scenes.jsx';

const PERSIST_KEY = 'studio-stripe-actions';

export default function StripeActions() {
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
        duration={55.9}
        background="hsl(var(--background))"
        persistKey={PERSIST_KEY}
        autoplay={autoplay}
      >
        {/* Shot 1 — opens the piece. Headline types in as VO says
            "Billing questions come in every day"; stacks fill while VO
            names refunds / invoices / subscriptions. 0 → 9.5 */}
        <Sprite start={0}    end={9.5}>   <Shot1_TicketsVsChat   /> </Sprite>

        {/* YourGPT × Stripe lockup — wipe-in starts at 9.5 so the lockup
            forms as VO says "now connected to Stripe". Tight 4s sprite:
            ~1.7s entry + 1.5s hold + wipe-out, then chats begin. 9.5 → 13.5 */}
        <Sprite start={9.5}  end={13.5}>  <Shot2_StripeLockup    /> </Sprite>
        {/* Chat actions sequence — overlaps the tail of Shot 2's fade-out.
            Sprite starts at 12.8 so Maya's first user bubble (chat-local
            0.3s) lands at 13.1 absolute — exactly when the lockup's
            wipe-out completes. The 0.7s overlap (12.8 → 13.5) cross-fades
            the lockup's dying opacity into the chat scene's enter.
            12.8 → 34.5 */}
        <Sprite start={12.8} end={34.5}>  <Shot3_ChatActions     /> </Sprite>
        {/* Hero category cards: Manage / Invoices / Refund / Cancellation
            → arrows converge → bot bubble lands — 34.5 → 42.5 */}
        <Sprite start={34.5} end={42.5}>  <Shot6_ActionCatalog   /> </Sprite>
        {/* Outro Pre — scattered composer gallery: 5 pills land at their
            own canvas positions, type their question, and each send button
            morphs into a green check before the next pill starts. 42.5 → 47.5 */}
        <Sprite start={42.5} end={47.5}>  <Scene_QueriesShowcase /> </Sprite>
        {/* Billing reveal — two-line payoff sentence reveals word-by-word,
            held with hook-word emphasis, then exits to make room for the
            outro brand stamp. 47.5 → 51.9 */}
        <Sprite start={47.5} end={51.9}>  <Scene_BillingReveal   /> </Sprite>
        {/* Outro brand stamp — VO's "With YourGPT AI Chatbot" tail
            (~52.5–54.7) plays during this scene, so the brand mention
            audibly + visibly overlap. 51.9 → 55.9 */}
        <Sprite start={51.9} end={55.9}>  <Scene_Outro           /> </Sprite>
      </Stage>
      {/* {import.meta.env.DEV && <Agentation />} */}
    </>
  );
}
