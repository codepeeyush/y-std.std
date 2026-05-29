// Default-exported Animation — mounted by /animations/training-inconsistencies
// route. Revamped 12-beat narrative aligned with the TTS script in
// `tts-script.txt`. Visual language matches omnichannel-v2 / widget-voice
// (dark theme, scaleY squish handoffs, easeOutBack springs, card elevation,
// shared-element morphs). The existing Scan / Alert+List / Fix beats are
// kept (the strongest parts of the original) and the rest is replaced.
import React from 'react';
import { Stage, Sprite } from '@lib/stage';
import {
  Scene1_Intro,            // squish-handoff intro (NEW)
  Scene_DataIngestion,     // sources fly into KB disc (NEW — Beat 2)
  Scene_DuplicationDrift,  // two tiles, drift to outdated/updated (NEW — Beat 3+4)
  Scene_TwoPhones,         // side-by-side phones, warning badge (NEW — Beat 5+6+7)
  Scene_ScanToList,        // scan → bell → alert → list → fix-expand (Beats 8+9+10 combined, single shared morph; renders ShotM_FixExpand inline at FIX_HANDOFF)
  Scene_ResolvedBubble,    // resolved bot bubble (NEW — Beat 11)
  Scene_Outro,             // brand smash lockup (NEW)
  ExitWipe,
} from './scenes.jsx';

const PERSIST_KEY = 'studio-training-inconsistencies';

export default function TrainingInconsistencies() {
  const qs = new URLSearchParams(window.location.search);
  const qT = parseFloat(qs.get('t'));
  if (Number.isFinite(qT)) {
    try { localStorage.setItem(`${PERSIST_KEY}:t`, String(qT)); } catch {}
  }
  const autoplay = qs.get('pause') !== '1';

  // Sprite timings tracked against the Sarah single-take VO (~47s with
  // break-tag pacing) using Scribe per-word timestamps. Total runtime
  // 50s — the main VO ends at 46.46, then the brand-smash plays fully
  // (~2.3s) leaving ~1s of headroom for the CTA TTS to be added later.
  return (
    <Stage
      width={1920}
      height={1080}
      duration={50}
      background="hsl(var(--background))"
      persistKey={PERSIST_KEY}
      autoplay={autoplay}
    >
      {/* Sprite boundaries derived from the actual VO via Scribe (see
          assets/voice/vo_full_alt.srt). Each beat ends shortly AFTER its
          VO line finishes so nothing is clipped at the boundary. */}

      {/* Beat 1 — Intro · VO  0.70 → 2.76 */}
      <Sprite start={0}     end={3.5}>    <Scene1_Intro /> </Sprite>

      {/* Beat 2 — Data ingestion · VO  3.92 → 9.96 */}
      <Sprite start={3.5}   end={10.3}>   <Scene_DataIngestion /> </Sprite>

      {/* Beat 3 + 4 — Drift · VO  10.58 → 16.90 */}
      <Sprite start={10.3}  end={17.3}>   <Scene_DuplicationDrift /> </Sprite>

      {/* Beat 5 + 6 + 7 — Two-phone consequence · VO  17.74 → 24.62 */}
      <Sprite start={17.3}  end={24.9}>   <Scene_TwoPhones /> </Sprite>

      {/* Beats 8 + 9 + 10 — single combined scene. The shared morphing
          card flows disc → bell → alert → list panel, the rows stagger
          in, then the High row expands and the fix-resolve flow plays
          out on the SAME DOM tree (FixPanelInner mounted inside the
          morphing card). VO  25.54 → 39.70 spans:
            "YourGPT continuously scans..."  → 25.54-28.78
            "...spots every inconsistency...flags them..." → 29.34-34.16
            "Open the issue, see which sources disagree..." → 34.90-39.70
          FIX_HANDOFF (sprite-local 10.0 = absolute 34.9) is aligned
          with the start of the "Open the issue" line. */}
      <Sprite start={24.9}  end={40.85}>  <Scene_ScanToList /> </Sprite>

      {/* Beat 11 — Resolved bubble. The scene's headline ("One answer.
          Every time.") and the single resolved answer carry BOTH:
            VO 10 "Your bot stops contradicting itself."  40.50 → 42.44
            VO 11 "One answer, every time — for support that actually
                   helps."                                43.06 → 46.46
          So the main VO never lands on the brand-smash logo. Later, the
          Outro gets its own dedicated CTA TTS. */}
      <Sprite start={40}    end={46.6}>   <Scene_ResolvedBubble /> </Sprite>

      {/* Beat 12 — Brand smash + CTA placeholder. Currently silent. The
          smash itself plays out over its first ~2.3s; the remaining ~1s
          is held for the CTA TTS to be added later. */}
      <Sprite start={46.6}  end={50}>     <Scene_Outro /> </Sprite>
    </Stage>
  );
}
