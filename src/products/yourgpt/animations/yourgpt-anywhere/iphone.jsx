// iPhone 17 Pro mockup — silver titanium, code-built, morph-friendly.
// Reference: assets/mockups/iphone-17-pro/silver-portrait.png in xstudio.
//
// Structure: outer shell (frame) → screen (children slot) → dynamic island.
// Side buttons are absolutely-positioned siblings of the shell so they
// don't fight border-radius clipping during morph.
import React from 'react';

// Reference PNG aspect: 1341 × 2738 → H/W ≈ 2.04
const ASPECT = 2.04;

export default function IPhoneMock({
  width = 360,
  className = '',
  style = {},
  screenStyle = {},
  children,
}) {
  const height = width * ASPECT;

  // All chrome dims derive from `width` so the mock scales cleanly.
  const cornerRadius  = width * 0.165;
  const bezelW        = width * 0.022;          // bezel thickness — thin & uniform
  const screenRadius  = cornerRadius - bezelW * 0.6;

  // Dynamic Island
  const islandWidth   = width * 0.31;
  const islandHeight  = width * 0.085;
  const islandTop     = width * 0.045;
  const cameraDot     = width * 0.038;

  // Side buttons
  const btnW          = width * 0.013;
  const actionTop     = width * 0.165;
  const actionH       = width * 0.07;
  const volumeUpTop   = width * 0.27;
  const volumeUpH     = width * 0.115;
  const volumeDnTop   = volumeUpTop + volumeUpH + width * 0.04;
  const volumeDnH     = width * 0.115;
  const powerTop      = width * 0.32;
  const powerH        = width * 0.20;

  return (
    <div
      data-mock="iphone"
      className={className}
      style={{
        position: 'relative',
        width,
        height,
        ...style,
      }}
    >
      {/* Side buttons — rendered first so the shell sits on top of any
          inset overlap. Slightly inboard so they look set into the frame. */}
      <SideButton side="left"  top={actionTop}    height={actionH}    width={btnW} />
      <SideButton side="left"  top={volumeUpTop}  height={volumeUpH}  width={btnW} />
      <SideButton side="left"  top={volumeDnTop}  height={volumeDnH}  width={btnW} />
      <SideButton side="right" top={powerTop}     height={powerH}     width={btnW} />

      {/* Outer shell — silver titanium frame */}
      <div
        data-mock-part="shell"
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: cornerRadius,
          // Silver titanium — bright, with a subtle vertical sheen.
          background:
            'linear-gradient(135deg, #b8b8bb 0%, #e5e5e7 18%, #c4c4c7 38%, #f0f0f2 58%, #b8b8bb 82%, #d8d8da 100%)',
          boxShadow:
            '0 60px 120px -30px rgba(0,0,0,0.45), ' +
            '0 20px 50px -20px rgba(0,0,0,0.28), ' +
            'inset 0 0 0 1px rgba(255,255,255,0.5), ' +
            'inset 0 0 0 2px rgba(0,0,0,0.08)',
        }}
      >
        {/* Screen */}
        <div
          data-mock-part="screen"
          style={{
            position: 'absolute',
            top: bezelW,
            left: bezelW,
            right: bezelW,
            bottom: bezelW,
            borderRadius: screenRadius,
            overflow: 'hidden',
            background: '#000',
            boxShadow: 'inset 0 0 0 0.5px rgba(0,0,0,0.4)',
            ...screenStyle,
          }}
        >
          {children}

          {/* Dynamic Island — sits over screen content */}
          <div
            data-mock-part="island"
            style={{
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
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.04)',
              zIndex: 5,
            }}
          >
            {/* Camera dot — slight inner ring for the lens read */}
            <div
              style={{
                width: cameraDot,
                height: cameraDot,
                borderRadius: '50%',
                background:
                  'radial-gradient(circle at 35% 30%, #1a2b40 0%, #0a1220 60%, #000 100%)',
                boxShadow:
                  'inset 0 0 0 1px rgba(255,255,255,0.05), ' +
                  'inset 0 0 ' + cameraDot * 0.3 + 'px rgba(0,80,180,0.15)',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function SideButton({ side, top, height, width }) {
  const isLeft = side === 'left';
  return (
    <div
      style={{
        position: 'absolute',
        top,
        height,
        width,
        [isLeft ? 'left' : 'right']: -width * 0.45,
        borderRadius: width * 0.4,
        background:
          'linear-gradient(' + (isLeft ? '90deg' : '270deg') + ', ' +
          '#a8a8ab 0%, #d8d8da 50%, #e8e8ea 100%)',
        boxShadow:
          'inset 0 0 0 0.5px rgba(0,0,0,0.2), ' +
          '0 1px 2px rgba(0,0,0,0.2)',
      }}
    />
  );
}
