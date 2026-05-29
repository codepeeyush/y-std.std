// YGPTCreditBar — Overview promo.
//
// 89 s timeline mapped to research/script.md. Each scene corresponds to a
// storyboard cell in research/storyboard.png. Scenes manage their own
// enter/exit envelope (see SceneRoot in scenes.jsx) so the Sprite ranges
// here do NOT overlap — they butt up cleanly.
//
// EXCEPTION: Scenes 9 ↔ 10. The AT LIMIT card morphs from inside the popover
// in Scene 9 to its macro position in Scene 10 as a shared-element transition.
// Sprite ranges for Scenes 9 and 10 overlap by 0.5s so the SceneRoot envelope
// cross-fade between them is invisible — viewer perceives one continuous
// rendering of the card at its macro state.
import React from 'react';
import { Stage, Sprite } from '@lib/stage';
import {
  Scene_AlwaysRunning,
  Scene_Channels,
  Scene_Problem,
  Scene_Babysitting,
  Scene_Stops,
  Scene_Meet,
  Scene_LivesInBar,
  Scene_StatusColors,
  Scene_OneClick,
  Scene_RiskFirst,
  Scene_Notifications,
  Scene_Anywhere,
  Scene_MultiOrg,
  Scene_Outro,
} from './scenes.jsx';

const PERSIST_KEY = 'studio-creditbar-overview';

// Scene timing (seconds). Sum = 70.5.
// Each scene's hero moment is preserved; trims come from end-of-scene padding
// only. The Scene 9 ↔ 10 overlap stays at 1s for the invisible cross-fade.
const T = [
  [  0,    5,    Scene_AlwaysRunning], // "Your AI business is running every minute."
  [  5,   10,    Scene_Channels],      // "Chatbots / Voice agents / Campaigns ..."
  [ 10,   15,    Scene_Problem],       // "You don't know when credits run out."
  [ 15,   20.5,  Scene_Babysitting],   // "Open. Check. Switch. Hope. Repeat."
  [ 20.5, 26,    Scene_Stops],         // "Limits hit. Silent. Stopped. Paused."
  [ 26,   30,    Scene_Meet],          // "YGPTCreditBar fixes that."
  [ 30,   35,    Scene_LivesInBar],    // "Lives in your Mac menu bar."
  [ 35,   39.5,  Scene_StatusColors],  // "Green / Yellow / Red."
  [ 39.5, 47.5,  Scene_OneClick],      // "One click shows full usage."
                                       //  (transition into Scene 10 over the last 1.4s)
  [ 46.5, 51,    Scene_RiskFirst],     // "Highest risk usage first."
                                       //  (1s overlap with Scene 9 for cross-fade)
  [ 51,   56.5,  Scene_Notifications], // "Native notifications at 80/95/100%."
  [ 56.5, 61,    Scene_Anywhere],      // "Even in Figma, on a call, ..."
  [ 61,   65.5,  Scene_MultiOrg],      // "Every alert names the org."
  [ 65.5, 70.5,  Scene_Outro],         // "Heartbeat in your menu bar."
];

const DURATION = T[T.length - 1][1];

export default function CreditBarOverview() {
  const qs = new URLSearchParams(window.location.search);
  const autoplay = qs.get('pause') !== '1';

  return (
    <Stage
      width={1920}
      height={1080}
      duration={DURATION}
      background="#F8FAFC"
      persistKey={PERSIST_KEY}
      autoplay={autoplay}
    >
      {T.map(([start, end, Scene], i) => (
        <Sprite key={i} start={start} end={end}>
          <Scene />
        </Sprite>
      ))}
    </Stage>
  );
}
