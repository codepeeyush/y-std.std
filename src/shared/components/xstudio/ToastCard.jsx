import React, { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';

const VARIANT_CONFIG = {
  success: { color: '#4ade80', icon: '✓', glow: 'rgba(74,222,128,0.25)' },
  error: { color: '#f87171', icon: '✗', glow: 'rgba(248,113,113,0.25)' },
  info: { color: '#60a5fa', icon: 'ℹ', glow: 'rgba(96,165,250,0.25)' },
  warning: { color: '#fbbf24', icon: '⚠', glow: 'rgba(251,191,36,0.25)' },
};
const ENTER_DURATION = 0.4;
const EXIT_DURATION = 0.25;

export function ToastCard({
  title,
  message,
  variant = 'info',
  duration = 3,
  width = 320,
  tl,
  at = 0,
}) {
  const rootRef = useRef(null);
  const cfg = VARIANT_CONFIG[variant];
  const holdDuration = Math.max(0, duration - ENTER_DURATION - EXIT_DURATION);

  useLayoutEffect(() => {
    if (!rootRef.current) return;
    const root = rootRef.current;
    gsap.set(root, { opacity: 0, y: 40 });
    if (tl) {
      const tweens = [
        tl.to(root, { opacity: 1, y: 0, duration: ENTER_DURATION, ease: 'back.out(1.4)' }, at),
        tl.to(
          root,
          { opacity: 0, y: 40, duration: EXIT_DURATION, ease: 'power2.in' },
          at + ENTER_DURATION + holdDuration
        ),
      ];
      return () => tweens.forEach((t) => t.kill());
    } else {
      const selfTl = gsap.timeline();
      selfTl.to(root, { opacity: 1, y: 0, duration: ENTER_DURATION, ease: 'back.out(1.4)' }, 0);
      if (holdDuration > 0) selfTl.to({}, { duration: holdDuration }, ENTER_DURATION);
      selfTl.to(
        root,
        { opacity: 0, y: 40, duration: EXIT_DURATION, ease: 'power2.in' },
        ENTER_DURATION + holdDuration
      );
      return () => selfTl.kill();
    }
  }, [title, message, variant, duration, width, tl, at, holdDuration]);

  return (
    <div
      ref={rootRef}
      style={{
        opacity: tl ? 0 : 1,
        width,
        borderRadius: 12,
        background: 'rgba(15, 16, 24, 0.92)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border: '1px solid rgba(255,255,255,0.09)',
        boxShadow:
          '0 8px 40px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.04), inset 0 1px 0 rgba(255,255,255,0.06)',
        padding: '14px 16px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: 12,
        fontFamily: 'Inter, system-ui, sans-serif',
        WebkitFontSmoothing: 'antialiased',
        position: 'relative',
      }}
    >
      <div
        style={{
          flexShrink: 0,
          width: 32,
          height: 32,
          borderRadius: 8,
          background: cfg.glow,
          border: `1px solid ${cfg.color}33`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 14,
          color: cfg.color,
          marginTop: 1,
        }}
      >
        {cfg.icon}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: 14,
            fontWeight: 600,
            color: '#f1f5f9',
            lineHeight: 1.35,
            letterSpacing: '-0.01em',
          }}
        >
          {title}
        </div>
        {message && (
          <div
            style={{
              fontSize: 13,
              color: 'rgba(255,255,255,0.45)',
              lineHeight: 1.45,
              marginTop: 3,
            }}
          >
            {message}
          </div>
        )}
      </div>

      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 10,
          bottom: 10,
          width: 3,
          borderRadius: '0 2px 2px 0',
          background: cfg.color,
          boxShadow: `0 0 8px ${cfg.color}`,
        }}
      />
    </div>
  );
}
