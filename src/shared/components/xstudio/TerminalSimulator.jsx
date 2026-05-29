import React, { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';

const LINE_PREFIX = {
  command: '$ ',
  log: '  ',
  success: '✓ ',
  error: '✗ ',
  info: 'ℹ ',
};
const LINE_COLOR = {
  command: '#e2e8f0',
  log: '#94a3b8',
  success: '#4ade80',
  error: '#f87171',
  info: '#60a5fa',
};
const CURSOR_STYLE = `
  @keyframes xst-blink {
    0%, 100% { opacity: 1; }
    50%       { opacity: 0; }
  }
  .xst-terminal-cursor {
    display: inline-block;
    width: 0.55em;
    height: 1.1em;
    background: #e2e8f0;
    border-radius: 1px;
    margin-left: 2px;
    vertical-align: text-bottom;
    animation: xst-blink 0.9s step-end infinite;
  }
`;

export function TerminalSimulator({
  lines,
  title = 'Terminal',
  charsPerSecond = 30,
  chunkSize = 1,
  width = 640,
  height = 400,
  fontSize = 14,
  tl,
  at = 0,
}) {
  const rootRef = useRef(null);

  useLayoutEffect(() => {
    if (!rootRef.current) return;
    const root = rootRef.current;
    const tweens = [];
    const target = tl ?? gsap.timeline();
    const base = tl ? at : 0;
    if (tl) {
      gsap.set(root, { opacity: 0 });
      tweens.push(tl.to(root, { opacity: 1, duration: 0.25, ease: 'power2.out' }, at));
    }
    let cursor = 0.2;
    lines.forEach((line, idx) => {
      const lineEl = root.querySelector(`[data-terminal-line="${idx}"]`);
      const textEl = root.querySelector(`[data-terminal-text="${idx}"]`);
      if (!lineEl || !textEl) return;
      const fullText = LINE_PREFIX[line.type] + line.text;
      const revealDuration = Math.max(0.05, fullText.length / charsPerSecond);
      const extraDelay = line.delay ?? 0;
      const startAt = cursor + 0.15 + extraDelay;
      tweens.push(
        target.to(lineEl, { opacity: 1, duration: 0.05, ease: 'none' }, base + startAt)
      );
      const proxy = { progress: 0 };
      tweens.push(
        target.to(
          proxy,
          {
            progress: 1,
            duration: revealDuration,
            ease: 'none',
            onUpdate() {
              const charsToShow = Math.min(
                fullText.length,
                Math.ceil((proxy.progress * fullText.length) / chunkSize) * chunkSize
              );
              textEl.textContent = fullText.slice(0, charsToShow);
            },
            onComplete() {
              textEl.textContent = fullText;
            },
          },
          base + startAt + 0.05
        )
      );
      cursor = startAt + 0.05 + revealDuration;
    });
    if (!tl) {
      target.play();
      tweens.push(target);
    }
    return () => tweens.forEach((t) => t.kill());
  }, [lines, title, charsPerSecond, chunkSize, tl, at]);

  return (
    <>
      <style>{CURSOR_STYLE}</style>

      <div
        ref={rootRef}
        style={{
          opacity: tl ? 0 : 1,
          width,
          height,
          background: '#0d1117',
          borderRadius: 10,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          fontFamily: '"JetBrains Mono", "Fira Code", "Cascadia Code", monospace',
          fontSize,
          boxShadow: '0 24px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.06)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '11px 16px',
            background: '#161b22',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
            flexShrink: 0,
          }}
        >
          {['#ff5f57', '#febc2e', '#28c840'].map((color, i) => (
            <div
              key={i}
              style={{
                width: 12,
                height: 12,
                borderRadius: '50%',
                background: color,
                flexShrink: 0,
              }}
            />
          ))}
          <span
            style={{
              flex: 1,
              textAlign: 'center',
              fontSize: fontSize - 1,
              color: 'rgba(255,255,255,0.35)',
              letterSpacing: '0.02em',
              userSelect: 'none',
            }}
          >
            {title}
          </span>
          <div style={{ width: 52 }} />
        </div>

        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '16px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
          }}
        >
          {lines.map((line, idx) => (
            <div
              key={idx}
              data-terminal-line={idx}
              style={{
                opacity: 0,
                color: LINE_COLOR[line.type],
                lineHeight: 1.6,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-all',
              }}
            >
              <span data-terminal-text={idx} />
              {idx === lines.length - 1 && <span className="xst-terminal-cursor" />}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
