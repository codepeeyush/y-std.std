import React, { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';

export function BarChart({
  data,
  labels,
  barColor = '#6366f1',
  labelColor = '#94a3b8',
  width = 560,
  height = 320,
  showGrid = true,
  showValues = true,
  staggerDelay = 0.08,
  tl,
  at = 0,
}) {
  const rootRef = useRef(null);
  const paddingTop = 32;
  const paddingBottom = 48;
  const paddingLeft = 12;
  const paddingRight = 12;
  const gap = 6;
  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;
  const barW = (chartWidth - gap * (data.length - 1)) / data.length;
  const maxVal = Math.max(...data, 1);
  const baseY = paddingTop + chartHeight;
  const bars = data.map((val, i) => {
    const barH = (val / maxVal) * chartHeight;
    const x = paddingLeft + i * (barW + gap);
    const y = baseY - barH;
    return { x, y, w: barW, h: barH, val };
  });
  const gridYs = [0.25, 0.5, 0.75, 1].map(
    (pct) => paddingTop + chartHeight * (1 - pct)
  );

  useLayoutEffect(() => {
    const svg = rootRef.current;
    if (!svg) return;
    const ctx = gsap.context(() => {
      const barEls = svg.querySelectorAll('[data-bar]');
      const valueEls = svg.querySelectorAll('[data-value]');
      const labelEls = svg.querySelectorAll('[data-label]');
      const gridEls = svg.querySelectorAll('[data-grid]');
      gsap.set(barEls, { scaleY: 0, transformOrigin: '50% 100%' });
      gsap.set(valueEls, { opacity: 0 });
      gsap.set(labelEls, { opacity: 0 });
      gsap.set(gridEls, { opacity: 0 });
      const internalTl = gsap.timeline({ paused: !tl });
      if (tl) {
        gsap.set(svg, { opacity: 0 });
        internalTl.to(svg, { opacity: 1, duration: 0.2, ease: 'none' }, 0);
      }
      if (showGrid && gridEls.length) {
        internalTl.to(gridEls, { opacity: 1, duration: 0.3, ease: 'power2.out' }, 0.1);
      }
      internalTl.to(
        barEls,
        { scaleY: 1, duration: 0.9, ease: 'elastic.out(1, 0.6)', stagger: staggerDelay },
        0.2
      );
      if (showValues) {
        barEls.forEach((_, i) => {
          const valueEl = valueEls[i];
          if (!valueEl) return;
          const barStart = 0.2 + i * staggerDelay;
          internalTl.to(valueEl, { opacity: 1, duration: 0.25, ease: 'power2.out' }, barStart + 0.65);
        });
      }
      if (labelEls.length) {
        internalTl.to(
          labelEls,
          { opacity: 1, duration: 0.3, ease: 'power2.out', stagger: staggerDelay * 0.5 },
          0.3
        );
      }
      if (tl) tl.add(internalTl, at);
      else internalTl.play();
    }, rootRef);
    return () => ctx.revert();
  }, [data, labels, barColor, showGrid, showValues, staggerDelay, tl, at]);

  return (
    <svg
      ref={rootRef}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ opacity: tl ? 0 : 1, overflow: 'visible' }}
      fontFamily="Inter, system-ui, sans-serif"
    >
      {showGrid &&
        gridYs.map((gy, i) => (
          <line
            key={i}
            data-grid
            x1={paddingLeft}
            y1={gy}
            x2={width - paddingRight}
            y2={gy}
            stroke="rgba(255,255,255,0.08)"
            strokeWidth={1}
            strokeDasharray="4 4"
          />
        ))}

      {bars.map((b, i) => (
        <g key={i}>
          <rect
            data-bar
            x={b.x}
            y={b.y}
            width={b.w}
            height={b.h}
            rx={4}
            fill={barColor}
            style={{ transformOrigin: `${b.x + b.w / 2}px ${baseY}px` }}
          />

          {showValues && (
            <text
              data-value
              x={b.x + b.w / 2}
              y={b.y - 8}
              textAnchor="middle"
              fontSize={11}
              fontWeight={600}
              fill="rgba(255,255,255,0.85)"
            >
              {b.val}
            </text>
          )}

          {labels?.[i] && (
            <text
              data-label
              x={b.x + b.w / 2}
              y={baseY + 20}
              textAnchor="middle"
              fontSize={11}
              fill={labelColor}
            >
              {labels[i]}
            </text>
          )}
        </g>
      ))}

      <line
        x1={paddingLeft}
        y1={baseY}
        x2={width - paddingRight}
        y2={baseY}
        stroke="rgba(255,255,255,0.12)"
        strokeWidth={1}
      />
    </svg>
  );
}
