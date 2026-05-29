// MCP360 brand tokens — extracted from the MCP360 design system.

import logoMain     from './assets/mcp360-logo.svg';
import logoSymbol   from './assets/mcp360-logo-symbol.svg';
import mcpLogo      from './assets/mcp-logo.svg';
import mTarsier     from './assets/mTarsier.svg';
import mTarsier2    from './assets/mtarsier-logo-2.svg';
import mTarsier2Dark from './assets/mtarsier-logo-2-dark.svg';
import mTarsierLogo from './assets/mtarsier-logo.svg';

export const brand = {
  name: 'MCP360',
  slug: 'mcp360',
  domain: 'mcp360.ai',

  colors: {
    primary:       '#7C3AED',    // purple
    primaryDark:   '#5B21B6',
    primaryLight:  '#C4B5FD',

    brandPurple:   '#831DFF',
    gradientStart: '#9B99FE',
    gradientEnd:   '#2BC8B7',
    greenLight:    '#1a7a4a',
    greenDark:     '#00ff88',

    background:      '#FFFFFF',
    foreground:      '#0A0A0A',
    muted:           '#F4F4F5',
    mutedForeground: '#71717A',
    border:          '#E4E4E7',

    destructive:     'oklch(0.577 0.245 27.325)',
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
    main:        logoMain,
    symbol:      logoSymbol,
    mcp:         mcpLogo,
    mTarsier:    mTarsier,
    mTarsier2:   mTarsier2,
    mTarsier2Dark: mTarsier2Dark,
    mTarsierLogo,
  },

  logoMark: logoSymbol,
  logoBoxed: false,

  defaultTheme: 'light',
  tagline: 'MCP, made for everyone.',
  url: 'mcp360.ai',

  introTitle: 'Every MCP. One console.',
  introEmphasis: 'One',

  designSystem: '/products/mcp360/design-system/index.html',
};
