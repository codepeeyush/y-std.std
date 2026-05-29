// Thin Stage wrapper used by per-product intro/outro animations.
//
// Theme is INHERITED from the studio's outer `.theme[data-theme=...]`
// wrapper (Studio.jsx) — we don't pin our own data-theme here, so when
// the user toggles the studio theme the animation flips with it. The
// brand still passes `theme` (light/dark) into the variant so it can
// pick theme-appropriate logo treatments + grain blend modes.
//
// `brand.defaultTheme` is the *intent* — used by the link script when
// embedding in claude-studio (passes ?theme=$defaultTheme on the URL,
// which Studio.jsx reads as urlOverride). For inline studio playback
// the user's local toggle wins.

import React, { useEffect, useState } from 'react';
import { Stage, Sprite } from '@lib/stage';
import { BrandIntroOutro, BRAND_INTRO_OUTRO_DURATIONS } from './index.jsx';

// Intro-1 timing scales with the number of emphasis pulses — each pulse
// takes ~1.4s, plus 1.2s of fade-in/out envelope.
function durationFor(variant, brand) {
  if (variant === 'intro-1') {
    const count = Array.isArray(brand.introEmphasis)
      ? brand.introEmphasis.length
      : (brand.introEmphasis ? 1 : 0);
    return Math.max(4.0, 2.5 + count * 1.5);
  }
  return BRAND_INTRO_OUTRO_DURATIONS[variant] || 4.5;
}

// Read the active theme by inspecting the closest .theme ancestor's
// data-theme attribute. Re-reads on storage events so cross-tab toggles
// stay in sync. Falls back to brand default.
function useActiveTheme(fallback) {
  const [theme, setTheme] = useState(() => readTheme(fallback));
  useEffect(() => {
    const update = () => setTheme(readTheme(fallback));
    update();
    window.addEventListener('storage', update);
    // The Studio shell flips data-theme on its outer wrapper; observe it
    // so we re-render when the user toggles light/dark in the sidebar.
    const root = document.querySelector('.theme[data-theme]');
    if (!root) return () => window.removeEventListener('storage', update);
    const obs = new MutationObserver(update);
    obs.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return () => {
      window.removeEventListener('storage', update);
      obs.disconnect();
    };
  }, [fallback]);
  return theme;
}
function readTheme(fallback) {
  if (typeof document === 'undefined') return fallback;
  const root = document.querySelector('.theme[data-theme]');
  const v = root?.getAttribute('data-theme');
  return v === 'dark' || v === 'light' ? v : fallback;
}

export function BrandIntroOutroAnimation({ brand, variant }) {
  const duration = durationFor(variant, brand);
  const fallbackTheme = brand.defaultTheme || 'light';
  const theme = useActiveTheme(fallbackTheme);
  const persistKey = `studio-${brand.slug}-${variant}`;

  return (
    <Stage
      width={1920}
      height={1080}
      duration={duration}
      // Canvas paints the theme bg via CSS variable — resolves against
      // the studio's outer .theme[data-theme=...] wrapper.
      background={theme === 'dark' ? '#0B0B0D' : '#FFFFFF'}
      persistKey={persistKey}
      autoplay
    >
      <Sprite start={0} end={duration}>
        <BrandIntroOutro
          variant={variant}
          // outro fields
          name={brand.name}
          url={brand.url}
          logo={brand.logoMark}
          logoBoxed={brand.logoBoxed !== false}
          logoBoxBg={brand.logoBoxBg}
          primary={brand.colors.primary}
          theme={theme}
          // intro fields
          title={brand.introTitle || brand.tagline || brand.name}
          emphasis={brand.introEmphasis}
          // ambient bg (e.g. delta4 grain shuffle)
          bgEffect={brand.bgEffect}
        />
      </Sprite>
    </Stage>
  );
}
