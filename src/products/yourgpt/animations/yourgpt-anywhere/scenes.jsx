// scenes.jsx — yourgpt-anywhere device morph scene.
//
// One shared "shell" element lerps through three poses (MacBook → iPhone →
// Apple Watch). Device-specific chrome (notch + base lip, dynamic island
// + side buttons, crown + side button) cross-fades on top so the shape
// transition reads as a real morph rather than a swap.
//
// Pattern is the time-lerped morph from omnichannel-intro-v2 — playhead
// drives interpolation, so the whole thing remains scrubbable.
import React from 'react';
import { useSprite, clamp, Easing } from '@lib/stage';
import yourgptLogoUrl from '@product/yourgpt/assets/yourgpt-chatbot-symbol-logo.svg';

const lerp = (a, b, t) => a + (b - a) * t;

// ── Beats ─────────────────────────────────────────────────────────────
// Chain: iPhone → Apple Watch → Browser. The iOS notification lives
// inside each device's screen as the persistent content — it doesn't
// morph; the devices morph around it.
export const BEATS = {
  phoneHold:  [0.00, 1.40],
  morph1:     [1.40, 2.60],   // phone → watch
  watchHold:  [2.60, 3.90],
  morph2:     [3.90, 5.10],   // watch → web
  webHold:    [5.10, 6.50],
  end:        6.50,
};

// ── Poses ─────────────────────────────────────────────────────────────
// Each pose specifies the shell rect + screen inset. Numbers tuned so each
// device reads at a comfortable on-canvas size for 1920×1080.

// Browser window — Safari-style chrome bar (traffic lights + address bar)
// sits in the top inset between shell-top and screen-top.
const BROWSER_CHROME_H = 46;
const POSE_WEB = {
  shellW: 980, shellH: 600,
  shellRadius: 12,
  screenT: BROWSER_CHROME_H, screenL: 1, screenR: 1, screenB: 1,
  screenRadius: 11,
  shellMix: 'silver',
};
const POSE_PHONE = {
  shellW: 320, shellH: 320 * 2.04,            // 320 × 653
  shellRadius: 320 * 0.165,                   // 53
  screenT: 7, screenL: 7, screenR: 7, screenB: 7,
  screenRadius: 320 * 0.165 - 4.2,            // ~49
  shellMix: 'silver',
};
const POSE_WATCH = {
  shellW: 300, shellH: 300 * 1.18,            // 300 × 354
  shellRadius: 300 * 0.32,                    // 96
  screenT: 16.5, screenL: 13.5, screenR: 13.5, screenB: 16.5,
  screenRadius: 300 * 0.32 - 6.75,            // ~89
  shellMix: 'black',
};

function lerpPose(a, b, t) {
  return {
    shellW:        lerp(a.shellW,        b.shellW,        t),
    shellH:        lerp(a.shellH,        b.shellH,        t),
    shellRadius:   lerp(a.shellRadius,   b.shellRadius,   t),
    screenT:       lerp(a.screenT,       b.screenT,       t),
    screenL:       lerp(a.screenL,       b.screenL,       t),
    screenR:       lerp(a.screenR,       b.screenR,       t),
    screenB:       lerp(a.screenB,       b.screenB,       t),
    screenRadius:  lerp(a.screenRadius,  b.screenRadius,  t),
    // shellMix: blend silver→black across morph2 only
    shellMixT: lerp(
      a.shellMix === 'black' ? 1 : 0,
      b.shellMix === 'black' ? 1 : 0,
      t
    ),
  };
}

function poseAt(t) {
  const ease = Easing.easeInOutCubic;
  const m1 = BEATS.morph1, m2 = BEATS.morph2;

  if (t <= BEATS.phoneHold[1]) return { ...POSE_PHONE, shellMixT: 0 };
  if (t <= m1[1]) {
    const p = ease(clamp((t - m1[0]) / (m1[1] - m1[0]), 0, 1));
    return lerpPose(POSE_PHONE, POSE_WATCH, p);
  }
  if (t <= BEATS.watchHold[1]) return { ...POSE_WATCH, shellMixT: 1 };
  if (t <= m2[1]) {
    const p = ease(clamp((t - m2[0]) / (m2[1] - m2[0]), 0, 1));
    return lerpPose(POSE_WATCH, POSE_WEB, p);
  }
  return { ...POSE_WEB, shellMixT: 0 };
}

// ── Chrome opacity timing ─────────────────────────────────────────────
// Chain: phone → watch → web. Each device chrome is full during its hold
// beat, fades OUT in the first half of the leaving morph, and the NEXT
// chrome fades in during the second half — keeping two chromes from
// overlapping mid-morph (which would look messy through the shape change).
function chromeOpacities(t) {
  const m1 = BEATS.morph1, m2 = BEATS.morph2;
  const m1d = m1[1] - m1[0];
  const m2d = m2[1] - m2[0];

  let mac = 0, phone = 0, watch = 0;

  if (t <= m1[0]) {
    phone = 1;
  } else if (t <= m1[1]) {
    if (t <= m1[0] + m1d * 0.5) {
      phone = 1 - (t - m1[0]) / (m1d * 0.5);
    } else {
      watch = (t - (m1[0] + m1d * 0.5)) / (m1d * 0.5);
    }
  } else if (t <= m2[0]) {
    watch = 1;
  } else if (t <= m2[1]) {
    if (t <= m2[0] + m2d * 0.5) {
      watch = 1 - (t - m2[0]) / (m2d * 0.5);
    } else {
      mac = (t - (m2[0] + m2d * 0.5)) / (m2d * 0.5);
    }
  } else {
    mac = 1;
  }

  const ease = Easing.easeInOutQuad;
  return {
    mac:   ease(clamp(mac, 0, 1)),
    phone: ease(clamp(phone, 0, 1)),
    watch: ease(clamp(watch, 0, 1)),
  };
}

// ── Scene ─────────────────────────────────────────────────────────────
export function Scene_DeviceMorph() {
  const { localTime } = useSprite();
  const pose = poseAt(localTime);
  const op = chromeOpacities(localTime);

  return (
    <div
      style={{
        position: 'absolute', inset: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      <div
        data-mock="morph"
        style={{
          position: 'relative',
          width: pose.shellW,
          height: pose.shellH,
        }}
      >
        {/* Apple Watch crown + side button (right of the shell). */}
        <WatchSideHardware pose={pose} opacity={op.watch} />

        {/* iPhone side buttons (outside left/right of shell). */}
        <PhoneSideHardware pose={pose} opacity={op.phone} />

        {/* Shell — silver layer */}
        <div
          data-mock-part="shell-silver"
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: pose.shellRadius,
            opacity: 1 - pose.shellMixT,
            background:
              'linear-gradient(135deg, #b8b8bb 0%, #e5e5e7 18%, #c4c4c7 38%, #f0f0f2 58%, #b8b8bb 82%, #d8d8da 100%)',
            boxShadow:
              '0 60px 120px -30px rgba(0,0,0,0.45), ' +
              '0 20px 50px -20px rgba(0,0,0,0.28), ' +
              'inset 0 0 0 1px rgba(255,255,255,0.5), ' +
              'inset 0 0 0 2px rgba(0,0,0,0.08)',
          }}
        />
        {/* Shell — black layer (fades in for watch) */}
        <div
          data-mock-part="shell-black"
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: pose.shellRadius,
            opacity: pose.shellMixT,
            background:
              'linear-gradient(135deg, #1a1a1c 0%, #2a2a2c 22%, #0a0a0c 50%, #2a2a2c 78%, #1a1a1c 100%)',
            boxShadow:
              '0 40px 80px -20px rgba(0,0,0,0.55), ' +
              '0 14px 30px -14px rgba(0,0,0,0.4), ' +
              'inset 0 0 0 1px rgba(255,255,255,0.04), ' +
              'inset 0 1px 0 rgba(255,255,255,0.06)',
          }}
        />

        {/* Browser chrome bar — sits in the top inset (between shell-top
            and screen-top). Collapses naturally as screenT lerps from 46 to 7. */}
        <BrowserChromeBar pose={pose} opacity={op.mac} />

        {/* Screen */}
        <div
          data-mock-part="screen"
          style={{
            position: 'absolute',
            top:    pose.screenT,
            left:   pose.screenL,
            right:  pose.screenR,
            bottom: pose.screenB,
            borderRadius: pose.screenRadius,
            overflow: 'hidden',
            background: '#000',
            boxShadow: 'inset 0 0 0 0.5px rgba(0,0,0,0.3)',
          }}
        >
          <SharedScreenContent pose={pose} chromeOp={op} />

          {/* Dynamic Island (iPhone) — sits on top of screen content */}
          <DynamicIsland pose={pose} opacity={op.phone} />
        </div>
      </div>
    </div>
  );
}

// ── Chrome subcomponents ──────────────────────────────────────────────

function PhoneSideHardware({ pose, opacity }) {
  if (opacity < 0.01) return null;
  const w = pose.shellW;
  const btnW = w * 0.013;
  const buttons = [
    { side: 'left',  top: w * 0.165, h: w * 0.07 },   // action
    { side: 'left',  top: w * 0.27,  h: w * 0.115 },  // vol up
    { side: 'left',  top: w * 0.425, h: w * 0.115 },  // vol down
    { side: 'right', top: w * 0.32,  h: w * 0.20 },   // power
  ];
  return (
    <div style={{ opacity, position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {buttons.map((b, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            top: b.top,
            height: b.h,
            width: btnW,
            [b.side]: -btnW * 0.45,
            borderRadius: btnW * 0.4,
            background:
              'linear-gradient(' + (b.side === 'left' ? '90deg' : '270deg') + ', ' +
              '#a8a8ab 0%, #d8d8da 50%, #e8e8ea 100%)',
            boxShadow:
              'inset 0 0 0 0.5px rgba(0,0,0,0.2), ' +
              '0 1px 2px rgba(0,0,0,0.2)',
          }}
        />
      ))}
    </div>
  );
}

function WatchSideHardware({ pose, opacity }) {
  if (opacity < 0.01) return null;
  const w = pose.shellW;
  const h = pose.shellH;
  const crownDia = w * 0.115;
  const crownTop = h * 0.305;
  const sideBtnTop = h * 0.55;
  const sideBtnH = h * 0.13;
  const sideBtnW = w * 0.025;
  return (
    <div style={{ opacity, position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {/* Crown */}
      <div
        style={{
          position: 'absolute',
          right: -crownDia * 0.32,
          top: crownTop,
          width: crownDia,
          height: crownDia,
          borderRadius: '50%',
          background:
            'linear-gradient(180deg, #5a5b5e 0%, #2a2a2c 50%, #5a5b5e 100%)',
          boxShadow:
            'inset 0 0 0 1px rgba(0,0,0,0.45), ' +
            'inset 0 0 0 2px rgba(255,255,255,0.08), ' +
            '0 2px 4px rgba(0,0,0,0.3)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: '24%',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #1a1a1c 0%, #3a3a3d 100%)',
          }}
        />
      </div>
      {/* Side button */}
      <div
        style={{
          position: 'absolute',
          right: -sideBtnW * 0.5,
          top: sideBtnTop,
          width: sideBtnW,
          height: sideBtnH,
          borderRadius: sideBtnW * 0.35,
          background: 'linear-gradient(270deg, #4a4a4d 0%, #1a1a1c 60%, #0a0a0c 100%)',
          boxShadow: 'inset 0 0 0 0.5px rgba(0,0,0,0.5)',
        }}
      />
    </div>
  );
}

function DynamicIsland({ pose, opacity }) {
  if (opacity < 0.01) return null;
  const w = pose.shellW;
  const islandWidth  = w * 0.31;
  const islandHeight = w * 0.085;
  const islandTop    = w * 0.045;
  const cameraDot    = w * 0.038;
  return (
    <div
      style={{
        opacity,
        position: 'absolute',
        top: islandTop,
        left: '50%',
        transform: 'translateX(-50%)',
        width: islandWidth,
        height: islandHeight,
        borderRadius: islandHeight / 2,
        background: '#000',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        paddingRight: islandHeight * 0.38,
        zIndex: 5,
      }}
    >
      <div
        style={{
          width: cameraDot,
          height: cameraDot,
          borderRadius: '50%',
          background:
            'radial-gradient(circle at 35% 30%, #1a2b40 0%, #0a1220 60%, #000 100%)',
        }}
      />
    </div>
  );
}

function BrowserChromeBar({ pose, opacity }) {
  // Lives in the top inset (shell-top → screen-top). Renders traffic lights
  // on the left and an address bar in the middle. Heights/sizes scale with
  // pose.screenT so as the morph collapses the inset, the chrome shrinks
  // gracefully along with it.
  if (opacity < 0.01) return null;
  const barH    = pose.screenT;
  const padX    = barH * 0.36;
  const dotSize = barH * 0.22;
  const dotGap  = dotSize * 0.7;
  const addressH = barH * 0.55;

  return (
    <div
      data-mock-part="browser-chrome"
      style={{
        opacity,
        position: 'absolute',
        top: 0,
        left: 0,
        width: pose.shellW,
        height: barH,
        // Round the top corners to match the shell.
        borderTopLeftRadius:  pose.shellRadius,
        borderTopRightRadius: pose.shellRadius,
        background: 'linear-gradient(180deg, #2c2c2e 0%, #232325 100%)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        display: 'flex',
        alignItems: 'center',
        paddingLeft: padX,
        paddingRight: padX,
        gap: padX,
        overflow: 'hidden',
      }}
    >
      {/* Traffic lights */}
      <div style={{ display: 'flex', gap: dotGap, flexShrink: 0 }}>
        <TrafficLight color="#ff5f57" size={dotSize} />
        <TrafficLight color="#febc2e" size={dotSize} />
        <TrafficLight color="#28c840" size={dotSize} />
      </div>

      {/* Address bar */}
      <div
        style={{
          flex: 1,
          height: addressH,
          minWidth: 0,
          borderRadius: addressH / 2,
          background: '#3a3a3d',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'rgba(255,255,255,0.85)',
          fontSize: addressH * 0.45,
          fontFamily:
            '-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif',
          letterSpacing: '-0.01em',
          boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.04)',
          padding: '0 ' + addressH * 0.5 + 'px',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
        }}
      >
        <span style={{ opacity: 0.65, marginRight: addressH * 0.22 }}>🔒</span>
        app.yourgpt.ai
      </div>
    </div>
  );
}

function TrafficLight({ color, size }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: color,
        boxShadow: 'inset 0 0 0 0.5px rgba(0,0,0,0.25)',
        flexShrink: 0,
      }}
    />
  );
}

// ── Shared screen content ─────────────────────────────────────────────
// Brand primary gradient as the lock-screen background, with an iOS-style
// notification card centered horizontally near the top. The notification
// stays visually consistent across all three poses — only its size scales
// with the screen, so the device morphs around it but the message stays.
function SharedScreenContent({ pose }) {
  const screenW = pose.shellW - pose.screenL - pose.screenR;
  const screenH = pose.shellH - pose.screenT - pose.screenB;

  // Notification sized so it reads at every pose: ~92% of screen width
  // capped at 360px (otherwise it'd look enormous in the browser pose).
  const notifW = Math.min(screenW * 0.92, 360);
  const notifH = notifW * 0.22;
  const notifTop = screenH * 0.10;

  // Card padding + icon box scale relative to notif height.
  const pad      = notifH * 0.16;
  const iconSize = notifH - pad * 2;
  const iconRad  = iconSize * 0.22;

  return (
    <div
      className="theme"
      style={{
        position: 'absolute',
        inset: 0,
        background: 'var(--gradient-primary)',
      }}
    >
      <div
        data-screen-part="notification"
        style={{
          position: 'absolute',
          top: notifTop,
          left: '50%',
          transform: 'translateX(-50%)',
          width: notifW,
          height: notifH,
          background: 'rgba(255,255,255,0.94)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderRadius: notifH * 0.32,
          display: 'flex',
          alignItems: 'center',
          padding: pad,
          gap: pad,
          boxShadow:
            '0 ' + notifH * 0.10 + 'px ' + notifH * 0.40 + 'px rgba(0,0,0,0.18), ' +
            'inset 0 0 0 0.5px rgba(255,255,255,0.6)',
          fontFamily:
            '-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif',
          color: '#000',
        }}
      >
        {/* App icon — YourGPT symbol on a brand-gradient rounded square */}
        <div
          style={{
            width: iconSize,
            height: iconSize,
            borderRadius: iconRad,
            background: 'var(--gradient-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: '0 1px 2px rgba(0,0,0,0.12)',
          }}
        >
          <img
            src={yourgptLogoUrl}
            alt=""
            draggable={false}
            style={{ width: iconSize * 0.66, height: iconSize * 0.66 }}
          />
        </div>

        {/* Text column */}
        <div
          style={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: notifH * 0.04,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              gap: pad * 0.5,
            }}
          >
            <span
              style={{
                fontWeight: 600,
                fontSize: notifH * 0.22,
                letterSpacing: '-0.01em',
              }}
            >
              YourGPT
            </span>
            <span
              style={{
                fontSize: notifH * 0.18,
                color: 'rgba(0,0,0,0.5)',
                flexShrink: 0,
              }}
            >
              now
            </span>
          </div>
          <div
            style={{
              fontSize: notifH * 0.20,
              lineHeight: 1.25,
              color: 'rgba(0,0,0,0.85)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            New message — How can I help today?
          </div>
        </div>
      </div>
    </div>
  );
}
