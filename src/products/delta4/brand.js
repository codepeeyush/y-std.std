// Delta4 brand tokens — extracted from /studio/public/products/delta4/design-system/tokens.css.
// Delta4 is YourGPT's parent company (delta4.io).

import logoLight from './assets/delta-logo-light.svg';
import logoDark  from './assets/delta-logo-dark.svg';
import logoIcon  from './assets/delta4-logo-icon.svg';

export const brand = {
  name: 'Delta4',
  slug: 'delta4',
  domain: 'delta4.io',

  colors: {
    bg:            '#0C0C0C',
    surface1:      '#111118',
    surface2:      '#16161f',
    surface3:      '#1d1d28',
    border:        '#2b2b2b',
    borderSubtle:  'rgba(255,255,255,0.06)',

    textPrimary:   '#f8fafc',
    textSecondary: '#94a3b8',
    textMuted:     '#4b5563',

    primary:       '#EE5252',    // coral red
    primaryDark:   '#c73d3d',
    primaryGlow:   'rgba(238,82,82,0.18)',

    purple:    '#9E7AFF',
    pink:      '#FE8BBB',
    blue:      '#7ab4e8',
    lightBlue: '#93d5e8',
    lime:      '#c9f264',

    color1: '#f5714a',  // orange
    color2: '#c45af5',  // purple/magenta
    color3: '#7ab4e8',  // blue
    color4: '#93d5e8',  // light blue
    color5: '#c9f264',  // yellow-green
  },

  font: {
    display: '"Inter", system-ui, sans-serif',
    body:    '"Inter", system-ui, sans-serif',
    hand:    '"Caveat", cursive',
    sketch:  '"Kalam", cursive',
    mono:    '"JetBrains Mono", "Fira Code", monospace',
  },

  radius: {
    sm: '4px',
    md: '6px',
    lg: '8px',
    xl: '12px',
    full: '9999px',
  },

  ease: {
    snap: 'cubic-bezier(0.16, 1, 0.3, 1)',
    soft: 'power3.out',
  },

  durations: {
    in: 0.4,
    out: 0.25,
    hold: 1.6,
  },

  logos: {
    light: logoLight,
    dark:  logoDark,
    icon:  logoIcon,
  },

  logoMark: logoIcon,
  // Logo is already a standalone mark — render it without the chip frame.
  logoBoxed: false,

  // Default theme for intro/outro scenes — Delta4's identity is dark by default.
  defaultTheme: 'dark',
  tagline: 'Build different.',
  url: 'delta4.io',

  // Intro headlines. `introEmphasis` is the substring to pulse with
  // variable-font weight in the intro-1 variant.
  // Two-line title; both Intent and Impact get the wght pulse + underline
  // (rendered in sequence). Newlines are preserved by the intro layout.
  introTitle: 'We build with Intent.\nWe make Impact.',
  introEmphasis: ['Intent', 'Impact'],

  // Background effect — Delta4's signature 10-step grain shuffle from
  // the design system. Renders as a continuous, time-independent overlay
  // on intros/outros so the bg never feels dead-flat.
  bgEffect: {
    kind: 'grain',
    src: '/products/delta4/background-noise.png',
    opacity: 1.0,
  },

  designSystem: '/products/delta4/design-system/index.html',
};
