// StormIntro — reusable intro pattern (Replit-style "problem storm").
//
//   1. Cinematic video plays in the background.
//   2. Brand chyron fades in (brand pill + topic pill).
//   3. Topic pill fades, brand pill stays.
//   4. Notification cards cascade in across the canvas — sense of
//      "complaints piling up".
//   5. Notifications clear; a two-line punchline reveals the problem.
//
// Drop a `videoSrc` to use real footage; without one, a moody radial
// gradient stands in. All timing is configurable via `beats`.

import React from 'react';
import { useSprite, useTimeline, useVideoSourceFps, snapToSourceFrame, Easing, clamp } from '@lib/stage';
import iosMailUrl     from '@assets/third-party-svg-logos/ios-icons/mail.svg';
import iosMessageUrl  from '@assets/third-party-svg-logos/ios-icons/imessage.svg';

// Notification bubbles use a normal frosted-blur backdrop instead of the
// previous iOS-26 liquid-glass refraction system. Faster to render, no
// per-bubble canvases, no SVG filter pipeline — just `backdrop-filter`.

// Curated layout slots — the bubbles are large (max-width 820px), so we
// hand-place them on a vertical ladder that staggers left ↔ right and
// keeps a generous gap between each row. Each entry can also include
// `rotate` and `scale` for a hint of organic variance.
const NOTIFICATION_SLOTS = [
  { left: 38, top: 18, rotate: -1.0, scale: 1.00 },   // top, slightly left
  { left: 28, top: 38, rotate: -0.6, scale: 0.96 },   // upper-left
  { left: 64, top: 38, rotate:  0.8, scale: 1.00 },   // upper-right
  { left: 50, top: 60, rotate: -0.4, scale: 1.02 },   // middle-center
  { left: 56, top: 80, rotate:  1.0, scale: 0.98 },   // bottom-right
  { left: 32, top: 80, rotate: -1.2, scale: 0.96 },   // bottom-left (overflow)
];

// Default beat sheet — sprite-local seconds.
const DEFAULT_BEATS = {
  badgeIn:        0.30,    // brand + topic pills fade in
  topicOut:       2.10,    // topic pill fades; brand stays
  notifyFrom:     2.40,    // first notification appears
  notifyStagger:  0.32,    // gap between notification entries
  notifyOut:      5.40,    // notifications fade out (and brand pill too)
  punchTop:       5.90,    // top punchline line
  punchBot:       7.10,    // bottom punchline line
};

// ── Brand pill ──────────────────────────────────────────────────────────────
function BrandPill({ brand, brandLogo, brandColor, opacity, enterY }) {
  return (
    <div
      className="squircle rounded-full"
      style={{
        background: brandColor,
        color: '#fff',
        padding: brandLogo ? '12px 22px 12px 14px' : '12px 22px',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        opacity,
        transform: `translateY(${enterY}px)`,
        fontSize: 24,
        fontWeight: 600,
        letterSpacing: '-0.012em',
        boxShadow:
          '0 8px 22px hsl(0 0% 0% / 0.35), 0 1px 0 hsl(0 0% 100% / 0.18) inset',
        whiteSpace: 'nowrap',
        cornerShape: 'squircle',
        WebkitCornerShape: 'squircle',
      }}
    >
      {brandLogo ? (
        <img
          src={brandLogo}
          alt=""
          aria-hidden
          style={{
            width: 30,
            height: 30,
            objectFit: 'contain',
            filter: 'brightness(0) invert(1)',
            display: 'block',
          }}
        />
      ) : (
        <span
          aria-hidden
          style={{
            width: 0,
            height: 0,
            borderTop: '9px solid transparent',
            borderBottom: '9px solid transparent',
            borderLeft: '14px solid #fff',
          }}
        />
      )}
      {brand}
    </div>
  );
}

// ── Topic pill ──────────────────────────────────────────────────────────────
function TopicPill({ topic, opacity, enterY }) {
  return (
    <div
      className="squircle rounded-full"
      style={{
        background: 'hsl(0 0% 100% / 0.95)',
        color: 'hsl(0 0% 10%)',
        padding: '12px 22px',
        fontSize: 24,
        fontWeight: 600,
        letterSpacing: '-0.012em',
        opacity,
        transform: `translateY(${enterY}px)`,
        boxShadow: '0 8px 22px hsl(0 0% 0% / 0.22)',
        whiteSpace: 'nowrap',
        cornerShape: 'squircle',
        WebkitCornerShape: 'squircle',
      }}
    >
      {topic}
    </div>
  );
}

// ── Notification card — sender ABOVE a frosted-blur pill that holds the
// iOS app icon + message body. ──────────────────────────────────────────
function NotificationCard({
  sender,
  text,
  kind = 'mail',                                  // 'mail' | 'message'
  left,
  top,
  rotate,
  opacity,
  driftY,
  scale,
}) {
  const isMessage = kind === 'message';
  const iconUrl   = isMessage ? iosMessageUrl : iosMailUrl;

  return (
    <div
      className="absolute"
      style={{
        left:  `${left}%`,
        top:   `${top}%`,
        transform:
          `translate(-50%, -50%) rotate(${rotate}deg) translateY(${driftY}px) scale(${scale})`,
        opacity,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 8,
        pointerEvents: 'none',
      }}
    >
      {/* Sender label sits ABOVE the bubble */}
      <span
        style={{
          fontSize: 22,
          fontWeight: 500,
          color: '#fff',
          letterSpacing: '-0.005em',
          textShadow: '0 2px 8px hsl(0 0% 0% / 0.65)',
          paddingLeft: 8,
        }}
      >
        {sender}
      </span>

      {/* Frosted bubble — heavy backdrop blur + dark tint so the pill
          reads cleanly against busy / bright video backgrounds. Rim
          highlights stay white-on-dark for the wet-glass sheen. */}
      <div
        className="squircle"
        style={{
          position: 'relative',
          isolation: 'isolate',
          borderRadius: 24,
          padding: '14px 36px 14px 14px',
          background: 'hsl(0 0% 0% / 0.45)',
          backdropFilter: 'blur(36px) saturate(130%) brightness(0.92)',
          WebkitBackdropFilter: 'blur(36px) saturate(130%) brightness(0.92)',
          boxShadow: [
            '0 18px 44px hsl(0 0% 0% / 0.45)',
            'inset 0 0 0 1px hsl(0 0% 100% / 0.14)',
            'inset 0 1px 0 hsl(0 0% 100% / 0.20)',
          ].join(', '),
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          maxWidth: 820,
          cornerShape: 'squircle',
          WebkitCornerShape: 'squircle',
        }}
      >
        {/* iOS app icon — real Apple SVG, bigger; drop-shadow for depth */}
        <img
          src={iconUrl}
          alt=""
          aria-hidden
          style={{
            width: 64,
            height: 64,
            objectFit: 'contain',
            display: 'block',
            flexShrink: 0,
            filter: 'drop-shadow(0 3px 6px hsl(0 0% 0% / 0.34))',
            position: 'relative',
            zIndex: 1,
          }}
        />

        {/* Message body */}
        <span
          style={{
            fontSize: 30,
            fontWeight: 500,
            color: '#fff',
            letterSpacing: '-0.012em',
            lineHeight: 1.2,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            position: 'relative',
            zIndex: 1,
          }}
        >
          {text}
        </span>
      </div>
    </div>
  );
}

// ── Punchline line — fades in, then a white wipe sweeps across with the
// text colour flipping from white → black inside the wiped region.
// Layered structure (back → front):
//   1. white wipe bar (absolute, clipped to wipe progress)
//   2. white text   (relative, clipped to the UN-wiped region)
//   3. black text   (absolute, clipped to the wiped region)
// 2 + 3 are the SAME glyphs at the SAME size, so they form one continuous
// word with a colour break exactly at the wipe edge. ──
function PunchLine({ text, fadeP, wipeP }) {
  const wipePct = wipeP * 100;
  return (
    <div
      style={{
        position: 'relative',
        display: 'inline-block',
        opacity: fadeP,
        transform: `translateY(${(1 - fadeP) * 14}px)`,
        willChange: 'transform, opacity',
        whiteSpace: 'nowrap',
        textAlign: 'left',
      }}
    >
      {/* (1) White wipe bar — extends slightly beyond the text bounds so
              the bar reads as a deliberate highlight rather than a tight
              text-shaped mask. */}
      <div
        aria-hidden
        style={{
          position: 'absolute',
          inset: '-6px -14px',
          background: '#ffffff',
          clipPath: `inset(0 ${100 - wipePct}% 0 0)`,
          boxShadow: '0 8px 26px hsl(0 0% 0% / 0.42)',
        }}
      />

      {/* (2) White text — the part of the line NOT yet wiped */}
      <span
        style={{
          position: 'relative',
          color: '#ffffff',
          textShadow: '0 4px 18px hsl(0 0% 0% / 0.55)',
          clipPath: `inset(0 0 0 ${wipePct}%)`,
        }}
      >
        {text}
      </span>

      {/* (3) Black text — same glyphs, overlaid, clipped to the wiped region */}
      <span
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          color: '#000000',
          clipPath: `inset(0 ${100 - wipePct}% 0 0)`,
        }}
      >
        {text}
      </span>
    </div>
  );
}

// ── Main component ──────────────────────────────────────────────────────────
export function StormIntro({
  videoSrc,
  brand,                                             // omit to skip the chyron entirely
  brandLogo,
  brandColor = 'hsl(var(--primary))',
  topic,
  notifications = [],
  punchlineTop,
  punchlineBottom,
  beats: customBeats,
}) {
  const showChyron = !!brand;

  const { localTime } = useSprite();
  const { playing } = useTimeline();
  const beats = { ...DEFAULT_BEATS, ...(customBeats ?? {}) };
  const videoRef = React.useRef(null);
  // Detect source-video fps so we can snap requested currentTime to its
  // own frame grid. Without this, exports at 60fps mis-correct seeks
  // against a 24fps source — see useVideoSourceFps in @lib/stage.
  const sourceFps = useVideoSourceFps(videoRef);

  // Timeline-driven video sync. Stage's `playing` flag selects strategy:
  //   • playing === true   → live preview, let video play naturally and
  //     only drift-correct (smooth audio + decoded-frame cadence).
  //   • playing === false  → scrub OR claude-studio's frame-accurate
  //     export (which steps localTime by 1/fps and waits for `seeked`
  //     before capturePage). PAUSE the video and ALWAYS seek to target,
  //     otherwise the export comes out at wall-clock rate, not timeline.
  React.useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    const dur = v.duration && Number.isFinite(v.duration) ? v.duration : 0;
    const rawTarget = dur > 0 ? ((localTime % dur) + dur) % dur : 0;
    // Snap to source-fps grid so the browser doesn't snap (the snap
    // distance can otherwise be larger than the exporter's tolerance,
    // causing it to mis-correct onto an adjacent source frame).
    const target = snapToSourceFrame(rawTarget, sourceFps);

    if (!playing) {
      // Scrub / export — exact frame.
      if (!v.paused) v.pause();
      if (dur > 0) {
        v.dataset.kcDesiredTime = String(target);
        if (Math.abs(v.currentTime - target) > 0.001) {
          try { v.currentTime = target; } catch {}
        }
      }
      return;
    }
    if (v.dataset.kcDesiredTime != null) delete v.dataset.kcDesiredTime;

    if (v.paused) v.play().catch(() => {});
    if (dur > 0 && Math.abs(v.currentTime - target) > 0.18) {
      try { v.currentTime = target; } catch {}
    }
  }, [localTime, playing, sourceFps]);

  // ── Badge opacities ────────────────────────────────────────────────────
  const badgeIn  = Easing.easeOutCubic(clamp((localTime - beats.badgeIn) / 0.45, 0, 1));
  const topicOut = Easing.easeInCubic(clamp((localTime - beats.topicOut) / 0.40, 0, 1));
  const brandOut = Easing.easeInCubic(clamp((localTime - beats.notifyOut) / 0.50, 0, 1));
  const brandOpacity = badgeIn * (1 - brandOut);
  const topicOpacity = badgeIn * (1 - topicOut);

  // ── Notifications fade window ──────────────────────────────────────────
  const notifsOut = Easing.easeInCubic(clamp((localTime - beats.notifyOut) / 0.55, 0, 1));

  // ── Punchline opacities + entry rise ──────────────────────────────────
  const punchTopP = Easing.easeOutCubic(clamp((localTime - beats.punchTop) / 0.55, 0, 1));
  const punchBotP = Easing.easeOutCubic(clamp((localTime - beats.punchBot) / 0.55, 0, 1));
  // Wipe-reveal progress — a white rectangle sweeps across each line and
  // the text flips from white → black inside the wiped region. Starts a
  // beat AFTER the line has faded in so the effect reads as a deliberate
  // emphasis rather than a load-in.
  const punchTopWipe = Easing.easeInOutCubic(clamp((localTime - (beats.punchTop + 0.55)) / 0.75, 0, 1));
  const punchBotWipe = Easing.easeInOutCubic(clamp((localTime - (beats.punchBot + 0.55)) / 0.75, 0, 1));

  return (
    <div
      className="absolute inset-0"
      style={{
        background: '#000',
        overflow: 'hidden',
      }}
    >
      {/* Background — video if provided, else moody radial gradient */}
      {videoSrc ? (
        <>
          <video
            ref={videoRef}
            src={videoSrc}
            muted
            playsInline
            loop
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
          />
          {/* Watermark cover — opaque smear over the bottom-right
              corner so any baked-in source-video watermark is fully
              hidden. Tall enough (260 px) to fully cover the Grok
              wordmark which sits a bit higher than the canvas edge.
              Feathered radial-gradient mask blends the patch smoothly
              into the surrounding video. */}
          <div
            aria-hidden
            style={{
              position: 'absolute',
              right: 0,
              bottom: 0,
              width: 480,
              height: 260,
              backdropFilter: 'blur(36px) saturate(120%) brightness(0.85)',
              WebkitBackdropFilter: 'blur(36px) saturate(120%) brightness(0.85)',
              background: 'hsl(20 10% 6% / 0.55)',
              maskImage:
                'radial-gradient(ellipse 90% 75% at 100% 100%, #000 55%, rgba(0,0,0,0.85) 78%, transparent 100%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 90% 75% at 100% 100%, #000 55%, rgba(0,0,0,0.85) 78%, transparent 100%)',
              pointerEvents: 'none',
            }}
          />
        </>
      ) : (
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 50% 60%, hsl(28 24% 22%) 0%, hsl(28 18% 12%) 55%, #060606 100%)',
          }}
        />
      )}

      {/* Vignette + bottom shadow for chyron readability */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 35%, hsl(0 0% 0% / 0.55) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Soft backdrop dim — ramps in when the notifications start so
          the storm + punchline read against a slightly muted video.
          Subtle (~8% black) but enough to lift the white glass + text. */}
      <div
        className="absolute inset-0"
        style={{
          background: 'hsl(0 0% 0%)',
          opacity: 0.22 * Easing.easeOutCubic(clamp((localTime - beats.notifyFrom) / 0.55, 0, 1)),
          pointerEvents: 'none',
        }}
      />

      {/* Brand chyron — only rendered when `brand` prop is provided.
          Anchored bottom-center. */}
      {showChyron && (
        <div
          className="absolute"
          style={{
            left: '50%',
            bottom: '20%',
            transform: 'translateX(-50%)',
            display: 'flex',
            gap: 14,
            alignItems: 'center',
            zIndex: 5,
            pointerEvents: 'none',
          }}
        >
          {brandOpacity > 0.001 && (
            <BrandPill
              brand={brand}
              brandLogo={brandLogo}
              brandColor={brandColor}
              opacity={brandOpacity}
              enterY={(1 - badgeIn) * 14}
            />
          )}
          {topic && topicOpacity > 0.001 && (
            <TopicPill
              topic={topic}
              opacity={topicOpacity}
              enterY={(1 - badgeIn) * 14}
            />
          )}
        </div>
      )}

      {/* Notification storm — uses curated non-overlapping slots. With
          the larger bubbles (up to ~820px wide) only ~5 fit comfortably
          on a 1920×1080 canvas without colliding. */}
      {notifications.map((n, i) => {
        const startAt = beats.notifyFrom + i * (beats.notifyStagger ?? 0.30);
        const tIn = clamp((localTime - startAt) / 0.50, 0, 1);
        const eIn = Easing.easeOutCubic(tIn);
        const op  = eIn * (1 - notifsOut);
        if (op <= 0.001) return null;

        // Either explicit per-notification position or pick from a curated
        // non-overlapping ladder of slots (top → bottom, alternating sides).
        const slot = n.position ?? NOTIFICATION_SLOTS[i % NOTIFICATION_SLOTS.length];
        const driftY = (1 - eIn) * 24;

        return (
          <NotificationCard
            key={i}
            sender={n.sender}
            text={n.text}
            kind={n.kind ?? (i % 2 === 0 ? 'mail' : 'message')}
            left={slot.left}
            top={slot.top}
            rotate={slot.rotate ?? 0}
            opacity={op}
            driftY={driftY}
            scale={slot.scale ?? 1}
          />
        );
      })}

      {/* Punchline — center, two stacked lines.
          Each line uses a WIPE reveal: a white rectangle sweeps across
          left→right, and the text colour flips from white to black
          inside the wiped region (classic editorial highlight). */}
      {(punchlineTop || punchlineBottom) && (
        <div
          className="absolute"
          style={{
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            textAlign: 'center',
            fontSize: 44,
            fontWeight: 600,
            letterSpacing: '-0.025em',
            lineHeight: 1.18,
            padding: '0 120px',
            maxWidth: 1300,
            pointerEvents: 'none',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 14,
          }}
        >
          {punchlineTop && (
            <PunchLine text={punchlineTop} fadeP={punchTopP} wipeP={punchTopWipe} />
          )}
          {punchlineBottom && (
            <PunchLine text={punchlineBottom} fadeP={punchBotP} wipeP={punchBotWipe} />
          )}
        </div>
      )}
    </div>
  );
}
