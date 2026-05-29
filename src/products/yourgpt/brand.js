// YourGPT brand tokens — colors, fonts, motion, and logo URLs.
//
//   import { brand } from '@product/yourgpt/brand';
//   <img src={brand.logos.main} />
//
// Logos are imported as ESM URLs so Vite hashes & inlines them into the
// build. Design-system reference is the static HTML at /products/yourgpt/.

import logoMain        from './assets/yourgpt-logo.svg';
import logoWhite       from './assets/yourgpt-logo-white.svg';
import logoLight       from './assets/yourgpt-logo-light.svg';
import iconStandard    from './assets/yourgpt-icon.svg';
import iconLight       from './assets/yourgpt-icon-light.svg';
import chatbotSymbol   from './assets/yourgpt-chatbot-symbol-logo.svg';
import chatbotLogo     from './assets/yourgpt-chatbot-logo.svg';
import chatbotLogoNav  from './assets/chatbot-logo-nav.svg';
import chatbotIcon     from './assets/chatbot-icon.svg';
import chatbotIconWhite from './assets/chatbot-icon-white.svg';
import miniBlue        from './assets/mini-chatbot-logo-blue.svg';
import miniDark        from './assets/mini-chatbot-logo-dark.svg';

export const brand = {
  name: 'YourGPT',
  slug: 'yourgpt',
  domain: 'yourgpt.ai',

  colors: {
    primary:        'hsl(219 98% 57%)',   // brand blue
    primaryDark:    'hsl(219 97% 51%)',
    primarySubtle:  'hsl(219 98% 96%)',

    gradientStart:  '#4E55F1',
    gradientEnd:    '#9D3CFF',

    galaxyBg:       '#081521',
    galaxyPrimary:  '#7761FF',
    galaxyDark:     '#573FEC',

    background:      'hsl(0 0% 100%)',
    foreground:      'hsl(224 71.4% 4.1%)',
    muted:           'hsl(220 14.3% 95.9%)',
    mutedForeground: 'hsl(220 8.9% 46.1%)',
    border:          'hsl(220 13% 91%)',

    destructive:     'hsl(0 84.2% 60.2%)',
  },

  font: {
    display: '"Sk-Modernist", Inter, system-ui, sans-serif',
    body:    '"Sk-Modernist", Inter, system-ui, sans-serif',
    mono:    '"JetBrains Mono", "Fira Code", monospace',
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
    main:           logoMain,
    white:          logoWhite,
    light:          logoLight,
    icon:           iconStandard,
    iconLight:      iconLight,
    chatbotSymbol:  chatbotSymbol,
    chatbotLogo:    chatbotLogo,
    chatbotLogoNav: chatbotLogoNav,
    chatbotIcon:    chatbotIcon,
    chatbotIconWhite: chatbotIconWhite,
    miniBlue,
    miniDark,
  },

  // Square mark used in product listing cards.
  logoMark: chatbotSymbol,

  designSystem: '/products/yourgpt/design-system/index.html',
};
