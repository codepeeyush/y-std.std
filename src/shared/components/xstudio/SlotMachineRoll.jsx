import React, { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';

export function SlotMachineRoll({
  from,
  to,
  fontSize = 64,
  color = '#ffffff',
  fontWeight = 700,
  tl,
  at = 0,
}) {
  const rootRef = useRef(null);
  const maxLen = Math.max(from.length, to.length);
  const fromPad = from.padStart(maxLen, ' ');
  const toPad = to.padStart(maxLen, ' ');
  const lineHeight = fontSize * 1.2;
  const colWidth = fontSize * 0.62;

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const stacks = root.querySelectorAll('[data-stack]');
    gsap.set(stacks, { y: 0 });
    if (tl) {
      gsap.set(root, { opacity: 0 });
      tl.to(root, { opacity: 1, duration: 0.2, ease: 'none' }, at);
      stacks.forEach((stack, i) => {
        if (fromPad[i] === toPad[i]) return;
        tl.to(stack, { y: -lineHeight, duration: 0.5, ease: 'power3.out' }, at + 0.1 + i * 0.05);
      });
    } else {
      const selfTl = gsap.timeline();
      stacks.forEach((stack, i) => {
        if (fromPad[i] === toPad[i]) return;
        selfTl.to(stack, { y: -lineHeight, duration: 0.5, ease: 'power3.out' }, 0.1 + i * 0.05);
      });
    }
    return () => {
      gsap.killTweensOf(root);
      gsap.killTweensOf(stacks);
    };
  }, [from, to, fontSize, fontWeight, color, fromPad, toPad, lineHeight, tl, at]);

  const sharedStyle = {
    display: 'inline-flex',
    width: colWidth,
    height: lineHeight,
    alignItems: 'center',
    justifyContent: 'center',
    userSelect: 'none',
    pointerEvents: 'none',
    flexShrink: 0,
  };

  return (
    <div
      ref={rootRef}
      style={{
        opacity: tl ? 0 : 1,
        display: 'inline-flex',
        flexDirection: 'row',
        alignItems: 'center',
        fontFamily: '"SF Pro Display", "Inter", system-ui, sans-serif',
        fontSize,
        fontWeight,
        color,
        lineHeight: 1,
        letterSpacing: '-0.02em',
      }}
    >
      {Array.from({ length: maxLen }).map((_, i) => {
        const fromChar = fromPad[i];
        const toChar = toPad[i];
        const same = fromChar === toChar;
        return (
          <div
            key={i}
            style={{
              position: 'relative',
              width: colWidth,
              height: lineHeight,
              overflow: 'hidden',
              flexShrink: 0,
            }}
          >
            <div
              data-stack
              style={{
                display: 'flex',
                flexDirection: 'column',
                willChange: same ? 'auto' : 'transform',
              }}
            >
              <div style={sharedStyle}>{fromChar === ' ' ? '\xA0' : fromChar}</div>
              <div style={sharedStyle}>{toChar === ' ' ? '\xA0' : toChar}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
