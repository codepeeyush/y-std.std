// Copilot SDK brand tokens — YourGPT's open-source SDK for in-app AI copilots.

import logoIcon          from './assets/logo-icon.svg';
import logoWordmark      from './assets/logo-wordmark.svg';
import logoWordmarkWhite from './assets/logo-wordmark-white.svg';
import logoFull          from './assets/logo.png';

export const brand = {
  name: 'Copilot SDK',
  slug: 'copilot-sdk',
  domain: 'copilot-sdk.yourgpt.ai',

  colors: {
    primary:       '#6352FF',    // brand purple
    primaryLight:  '#8B7EFF',
    primaryDark:   '#4A3BCC',
    primarySubtle: '#EEF0FF',

    background:      '#FFFFFF',
    foreground:      '#0A0A0F',
    muted:           '#F4F4F5',
    mutedForeground: '#71717A',
    border:          '#E4E4E7',

    destructive:     'hsl(0 84.2% 60.2%)',
  },

  font: {
    display: '"Geist", Inter, system-ui, sans-serif',
    body:    '"Geist", Inter, system-ui, sans-serif',
    mono:    '"Geist Mono", "JetBrains Mono", monospace',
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
    icon:          logoIcon,
    wordmark:      logoWordmark,
    wordmarkWhite: logoWordmarkWhite,
    full:          logoFull,
  },

  logoMark: logoIcon,
  // Logo is designed for a white surface — keep the chip background white
  // regardless of theme so the indigo mark always reads.
  logoBoxBg: '#FFFFFF',

  defaultTheme: 'light',
  tagline: 'Build in-app AI copilots.',
  url: 'copilot-sdk.yourgpt.ai',

  introTitle: 'AI copilots, anywhere.',
  introEmphasis: 'anywhere',

  designSystem: '/products/copilot-sdk/design-system/index.html',
};
