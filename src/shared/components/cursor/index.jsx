// Shared Cursor — custom-shaped pointer for animation "tap" moments.
//
// Drives:
//   • Visibility — quick fade in at `appearAt`, fade out at `hideAt`.
//   • Press feedback — at every `tapAt` (or `tapAts[]`), the cursor
//     squeezes to 0.84× scale then springs back via easeOutBack so the
//     tap reads as a real press, not a static cursor.
//
// The SVG hotspot is the TOP-LEFT of the artwork (cursor tip), so set
// `x`/`y` to the canvas point you want the tip to land on.

import React from 'react';
import { useSprite, Easing, clamp } from '@lib/stage';

const ASPECT = 31 / 40;        // SVG viewBox aspect

export function Cursor({
  x,
  y,
  appearAt = -Infinity,        // sprite-local sec the cursor fades in
  hideAt   =  Infinity,        // sprite-local sec the cursor fades out
  tapAt,                       // single tap moment (optional)
  tapAts,                      // OR array of tap moments
  size = 40,                   // visual height of the cursor (px)
  zIndex = 50,
  shadow = true,
}) {
  const { localTime } = useSprite();

  // Entry — cursor SLIDES IN from a far up-left offset and eases into
  // place. Visible travel sells the "moving on screen" feel rather than
  // a hard pop. Long, slow windows + a noticeably delayed exit drift
  // give the cursor a real on-screen presence.
  const ENTRY_DUR = 0.85;
  const EXIT_DUR  = 0.95;
  const ENTRY_DX  = -110;
  const ENTRY_DY  = -82;
  const EXIT_DX   =  64;
  const EXIT_DY   =  48;

  const enterT = clamp((localTime - appearAt) / ENTRY_DUR, 0, 1);
  const eEnter = Easing.easeOutCubic(enterT);
  const exitT  = clamp((localTime - hideAt) / EXIT_DUR, 0, 1);
  const eExit  = Easing.easeInCubic(exitT);

  const opacity = eEnter * (1 - eExit);
  if (opacity <= 0.001) return null;

  // Position offset — drifts INTO target during entry, drifts AWAY
  // during exit. Both phases run independently so the cursor reads as
  // a settled pointer between them.
  const dx = ENTRY_DX * (1 - eEnter) + EXIT_DX * eExit;
  const dy = ENTRY_DY * (1 - eEnter) + EXIT_DY * eExit;

  // Press scale — supports multiple taps via `tapAts` array. Each tap
  // dips hard (1 → 0.78) over 0.10s, then springs back through a slight
  // overshoot to 1 — pronounced enough to read as a real press.
  const taps = tapAts ?? (tapAt !== undefined ? [tapAt] : []);
  let pressScale = 1;
  for (const tap of taps) {
    const dt = localTime - tap;
    if (dt >= 0 && dt < 0.36) {
      let s = 1;
      if (dt < 0.10) {
        s = 1 - 0.22 * Easing.easeInCubic(dt / 0.10);          // press DOWN to 0.78
      } else {
        const u = (dt - 0.10) / 0.26;
        s = 0.78 + 0.22 * Easing.easeOutBack(u);              // spring up with overshoot
      }
      pressScale = Math.min(pressScale, s);                    // tightest squeeze wins
    }
  }

  return (
    <div
      style={{
        position: 'absolute',
        left: x + dx,
        top:  y + dy,
        width: size * ASPECT,
        height: size,
        transform: `scale(${pressScale})`,
        transformOrigin: '0% 0%',                              // tip = hotspot
        opacity,
        pointerEvents: 'none',
        zIndex,
        filter: shadow
          ? 'drop-shadow(0 4px 10px hsl(0 0% 0% / 0.40)) drop-shadow(0 1px 2px hsl(0 0% 0% / 0.25))'
          : 'none',
        willChange: 'transform, opacity, left, top',
      }}
    >
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 31 40"
        fill="none"
        aria-hidden="true"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M1.77635 0.985046C1.7909 0.553943 2.30748 0.342219 2.6201 0.639343L30.3398 26.9977C30.6863 27.3272 30.4129 27.9595 29.9111 27.9108C27.592 27.6846 24.2655 27.4207 21.1103 27.3874C19.5332 27.3707 17.9902 27.4117 16.6328 27.5456C15.2847 27.6786 14.0807 27.907 13.2031 28.2839C12.34 28.6546 11.354 29.3208 10.332 30.1393C9.30421 30.9626 8.21447 31.9604 7.14061 33.0134C4.99271 35.1196 2.888 37.47 1.43748 39.1472C1.11235 39.523 0.483926 39.2649 0.499985 38.7888L1.77635 0.985046Z"
          fill="white"
          stroke="#1F1F1F"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
