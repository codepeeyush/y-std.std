// Browser Extension — Product Overview animation.
// Architecture mirrors whatsapp-chatbot: IntroOutro bookends, brand bumper,
// canvas-atmosphere feature shots, ExitWipe transitions between content scenes.
//
// New motion-graphics shots vs original:
//   Shot_Pain          — circular task-loop with moving pulse dot
//   Shot_SolutionReveal — browser + panel materialise with glow + particles
import React from "react";
import { Stage, Sprite } from "@lib/stage";
import { ExitWipe, Scene_Intro, Shot_ContextGap, Shot_Problem, Shot_Pain, Shot_SolutionReveal, Shot_ExtensionDemo, Shot_NoMore, Shot_Audiences, Scene_Outro } from "./scenes.jsx";

const PERSIST_KEY = "studio-browser-extension-overview";

export default function BrowserExtensionOverview() {
  const qs = new URLSearchParams(window.location.search);
  const qT = parseFloat(qs.get("t"));
  if (Number.isFinite(qT)) {
    try {
      localStorage.setItem(`${PERSIST_KEY}:t`, String(qT));
    } catch {}
  }
  const autoplay = qs.get("pause") !== "1";

  return (
    <Stage width={1920} height={1080} duration={61.15} background="hsl(var(--background))" persistKey={PERSIST_KEY} autoplay={autoplay}>
      {/* Intro — IntroOutro intro-2 word-stagger — 0 → 5 */}
      <Sprite start={0} end={5}>
        {" "}
        <Scene_Intro />{" "}
      </Sprite>

      {/* Context-gap teaser — 5 → 9 (matches VO about other extensions) */}
      <Sprite start={5} end={9}>
        {" "}
        <Shot_ContextGap />{" "}
      </Sprite>

      {/* Problem — two-world barrier visual — 9 → 17.85 */}
      <Sprite start={9} end={17.85}>
        <ExitWipe>
          <Shot_Problem />
        </ExitWipe>
      </Sprite>

      {/* Pain — circular task-loop motion graphic — 17 → 23.85 */}
      <Sprite start={17} end={23.85}>
        <ExitWipe>
          <Shot_Pain />
        </ExitWipe>
      </Sprite>

      {/* Solution reveal — text punch + panel materialises — 23 → 28.85 */}
      <Sprite start={23} end={28.85}>
        <ExitWipe>
          <Shot_SolutionReveal />
        </ExitWipe>
      </Sprite>

      {/* Extension demo — 5 typed use-cases, 17 s hero — 28 → 45.85 */}
      <Sprite start={28} end={45.85}>
        <ExitWipe>
          <Shot_ExtensionDemo />
        </ExitWipe>
      </Sprite>

      {/* No more — strikethrough lines + positive outro — 45 → 50 */}
      <Sprite start={45} end={50}>
        <ExitWipe>
          <Shot_NoMore />
        </ExitWipe>
      </Sprite>

      {/* Audiences — for support / sales / ops / devs — 50 → 56 */}
      <Sprite start={50} end={56}>
        <ExitWipe>
          <Shot_Audiences />
        </ExitWipe>
      </Sprite>

      {/* Outro — IntroOutro outro-3 brand stamp — 56 → 61.15 */}
      <Sprite start={56} end={61.15}>
        {" "}
        <Scene_Outro />{" "}
      </Sprite>
    </Stage>
  );
}
