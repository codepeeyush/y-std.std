// Default-exported Animation — mounted by /animations/omnichannel-overview route.
// Storyboard: Omnichannel Overview — opens with an Apple-keynote-style logo
// punch-in that lands on Slack (10s, shared-element transitions), plays 6
// channel beats, lands on a unified inbox, finishes with a logo scatter
// and brand stamp. 60s end-to-end.
import React from 'react';
import { Stage, Sprite } from '@lib/stage';
import {
  Scene_Intro_LogoPunch,
  Scene_Intro_OmnichannelTypography,
  Shot1_ChannelChaos,
  Shot2_OneAIEveryChannel,
  Shot3_WhatsAppBeat,
  Shot4_InstagramBeat,
  Shot5_TelegramBeat,
  Shot6_EmailBeat,
  Shot7_DiscordBeat,
  Shot8_WebsiteBeat,
  Shot9_OneInbox,
  Shot10_LogoScatter,
  Scene_Outro_OmnichannelClose,
} from './scenes.jsx';

const PERSIST_KEY = 'studio-omnichannel-overview';

export default function OmnichannelOverview() {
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
      duration={60}
      background="hsl(var(--background))"
      persistKey={PERSIST_KEY}
      autoplay={autoplay}
    >
      {/* Shared-element intro: chunks → Introducing → spread → punch-in →
          Bots → Bots built by AI → AI can now build bots for → reel
          settles on Slack. 0 → 10 */}
      <Sprite start={0}  end={10}>  <Scene_Intro_LogoPunch           /> </Sprite>
      {/* Opening typography — three lines, third in primary blue. 10 → 14 */}
      <Sprite start={10} end={14}>  <Scene_Intro_OmnichannelTypography /> </Sprite>
      {/* 6 channel discs in 3×2 grid, red badges spike to 200+. 14 → 19 */}
      <Sprite start={14} end={19}>  <Shot1_ChannelChaos              /> </Sprite>
      {/* Discs converge into the YourGPT mark — "One AI. Every channel." 19 → 22 */}
      <Sprite start={19} end={22}>  <Shot2_OneAIEveryChannel         /> </Sprite>
      {/* Channel beats — 4s each, lockup line + tiny chat. 22 → 46 */}
      <Sprite start={22} end={26}>  <Shot3_WhatsAppBeat              /> </Sprite>
      <Sprite start={26} end={30}>  <Shot4_InstagramBeat             /> </Sprite>
      <Sprite start={30} end={34}>  <Shot5_TelegramBeat              /> </Sprite>
      <Sprite start={34} end={38}>  <Shot6_EmailBeat                 /> </Sprite>
      <Sprite start={38} end={42}>  <Shot7_DiscordBeat               /> </Sprite>
      <Sprite start={42} end={46}>  <Shot8_WebsiteBeat               /> </Sprite>
      {/* Unified inbox — channel-tagged conversations stream in. 46 → 52 */}
      <Sprite start={46} end={52}>  <Shot9_OneInbox                  /> </Sprite>
      {/* Logo scatter + "and more!" centered. 52 → 57 */}
      <Sprite start={52} end={57}>  <Shot10_LogoScatter              /> </Sprite>
      {/* Outro — "Meet your customers where they already are." + yourgpt.ai. 57 → 60 */}
      <Sprite start={57} end={60}>  <Scene_Outro_OmnichannelClose    /> </Sprite>
    </Stage>
  );
}
