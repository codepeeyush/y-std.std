// Apple Watch Series 10 (46mm) mockup — case only, jet black, no straps.
// Reference: assets/mockups/apple-watch-10-46mm/jet-black-portrait.png in xstudio.
//
// Real device: 46mm tall × 39mm wide → H/W ≈ 1.18 (portrait rounded square).
// Crown and side button on the right edge, very rounded corners.
import React from 'react';

const ASPECT = 46 / 39; // H / W

export default function AppleWatchMock({
  width = 320,
  className = '',
  style = {},
  screenStyle = {},
  children,
}) {
  const height        = width * ASPECT;
  const cornerRadius  = width * 0.32;            // very rounded — Series 10 curve
  const bezelX        = width * 0.045;           // bezel left/right
  const bezelY        = width * 0.055;           // bezel top/bottom (slightly more)
  const screenRadius  = cornerRadius - bezelX * 0.5;

  // Crown + side button on right edge.
  const crownDia      = width * 0.115;
  const crownTop      = height * 0.305;
  const sideBtnTop    = height * 0.55;
  const sideBtnH      = height * 0.13;
  const sideBtnW      = width * 0.025;

  return (
    <div
      data-mock="apple-watch"
      className={className}
      style={{
        position: 'relative',
        width,
        height,
        ...style,
      }}
    >
      {/* Crown — sits to the right, partially outside the case */}
      <div
        data-mock-part="crown"
        style={{
          position: 'absolute',
          right: -crownDia * 0.32,
          top: crownTop,
          width: crownDia,
          height: crownDia,
          borderRadius: '50%',
          // Polished metal cap with a knurled-edge feel.
          background:
            'linear-gradient(180deg, #5a5b5e 0%, #2a2a2c 50%, #5a5b5e 100%)',
          boxShadow:
            'inset 0 0 0 1px rgba(0,0,0,0.45), ' +
            'inset 0 0 0 2px rgba(255,255,255,0.08), ' +
            '0 2px 4px rgba(0,0,0,0.3)',
          zIndex: 1,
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
        data-mock-part="side-button"
        style={{
          position: 'absolute',
          right: -sideBtnW * 0.5,
          top: sideBtnTop,
          width: sideBtnW,
          height: sideBtnH,
          borderRadius: sideBtnW * 0.35,
          background:
            'linear-gradient(270deg, #4a4a4d 0%, #1a1a1c 60%, #0a0a0c 100%)',
          boxShadow: 'inset 0 0 0 0.5px rgba(0,0,0,0.5)',
          zIndex: 1,
        }}
      />

      {/* Case shell — jet black with subtle anodized sheen */}
      <div
        data-mock-part="shell"
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: cornerRadius,
          background:
            'linear-gradient(135deg, #1a1a1c 0%, #2a2a2c 22%, #0a0a0c 50%, #2a2a2c 78%, #1a1a1c 100%)',
          boxShadow:
            '0 40px 80px -20px rgba(0,0,0,0.55), ' +
            '0 14px 30px -14px rgba(0,0,0,0.4), ' +
            'inset 0 0 0 1px rgba(255,255,255,0.04), ' +
            'inset 0 1px 0 rgba(255,255,255,0.06)',
        }}
      >
        {/* Screen */}
        <div
          data-mock-part="screen"
          style={{
            position: 'absolute',
            top: bezelY,
            left: bezelX,
            right: bezelX,
            bottom: bezelY,
            borderRadius: screenRadius,
            overflow: 'hidden',
            background: '#000',
            boxShadow: 'inset 0 0 0 0.5px rgba(255,255,255,0.04)',
            ...screenStyle,
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
