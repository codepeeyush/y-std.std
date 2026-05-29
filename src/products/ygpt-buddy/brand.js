// YourGPT Buddy brand tokens — colors, fonts, motion, and logo URLs.
// Native iOS companion for YourGPT Studio: build, watch, and steer your live bot.
// "Your bot studio. In your pocket."
//
//   import { brand } from '@product/ygpt-buddy/brand';
//   <img src={brand.logos.icon} />
//
// Logo is imported as an ESM URL so Vite hashes & inlines it into the build.
// Sibling voice.js owns audio identity; this file owns visuals.

import logoIcon from './assets/ygpt-logo.png';

export const brand = {
  name: 'YourGPT Buddy',
  slug: 'ygpt-buddy',
  domain: 'yourgpt.ai',

  colors: {
    // Brand — YourGPT blue→violet gradient
    primary:       '#4E55F1',
    primaryDark:   '#3D43CC',
    primaryLight:  '#8B8FFF',
    primarySubtle: '#EEF0FF',

    gradientStart: '#4E55F1',
    gradientEnd:   '#9D3CFF',

    // Session-state language (matches in-app cards)
    statusOpen:    '#10B981',   // emerald
    statusPending: '#F59E0B',   // amber
    statusClosed:  '#6B7280',   // zinc
    userIndigo:    '#6366F1',   // user messages

    // Dark cinematic surfaces
    bg:       '#080B14',
    surface1: '#0F1320',
    surface2: '#161B2C',
    surface3: '#1F2538',

    border:       'rgba(255,255,255,0.08)',
    borderSubtle: 'rgba(255,255,255,0.04)',

    textPrimary:   '#F4F6FB',
    textSecondary: '#A9B1C6',
    textMuted:     '#6B748C',

    // Glass gradients
    glassTop:    'rgba(255,255,255,0.06)',
    glassBottom: 'rgba(255,255,255,0.02)',

    // Status
    success: '#10B981',
    warning: '#F59E0B',
    danger:  '#FF4D4D',

    destructive: 'hsl(0 84.2% 60.2%)',
  },

  font: {
    display: '"Inter", system-ui, sans-serif',
    body:    '"Inter", system-ui, sans-serif',
    mono:    '"JetBrains Mono", "Fira Code", monospace',
  },

  radius: {
    sm:   '8px',
    md:   '12px',
    lg:   '18px',
    xl:   '26px',
    full: '9999px',
  },

  ease: {
    snap:   'cubic-bezier(0.16, 1, 0.3, 1)',
    soft:   'power3.out',
    smooth: 'cubic-bezier(0.22, 1, 0.36, 1)',
  },

  durations: {
    fast: 0.22,
    in:   0.4,
    out:  0.25,
    hold: 1.6,
    slow: 2.2,
  },

  logos: {
    icon:  logoIcon,
    dark:  logoIcon,
    light: logoIcon,
  },

  logoMark:  logoIcon,
  logoBoxed: true,            // iOS app-icon style chip

  defaultTheme: 'dark',
  tagline: 'Your bot studio. In your pocket.',
  url: 'yourgpt.ai',

  // Intro typography
  introTitle: 'Your studio,\nin your pocket.',
  introEmphasis: 'pocket',

  // Background motion identity (dark glass + brand orbs)
  bgEffect: {
    kind: 'gradient-orb',
    colors: ['rgba(78,85,241,0.16)', 'rgba(157,60,255,0.12)', 'rgba(99,102,241,0.06)'],
    blur: 130,
    opacity: 1,
  },

  // UI motion language
  motion: {
    glassmorphism: true,
    floatingCards: true,
    parallax: 'subtle',
    blurStrength: 28,
    staggerRows: true,        // SessionsCard rows stagger-fade in
    iconBreathing: true,
  },

  // Product-specific metadata
  product: {
    platform: 'iOS 17+',
    builtWith: ['Expo', 'React Native', 'Reanimated'],
    style: 'native-mobile',
    tagline: 'Your bot studio. In your pocket.',
  },

  // Per-scene visual config (mirrors the 60s launch script in plan.md)
  scenes: {
    intro: {
      bg: 'dark-gradient',
      spotlight: 'indigo',
      noise: true,
    },
    chat: {
      glass: true,
      streamingShimmer: true,
      approvalPulse: true,
    },
    sessions: {
      statPills: true,
      sentimentGlow: true,
      rowStagger: true,
    },
    outro: {
      minimal: true,
      centeredLogo: true,
      ambientGlow: true,
    },
  },

  designSystem: '/products/ygpt-buddy/design-system/index.html',
};
