// YGPTCreditBar brand tokens
// Native macOS menu-bar companion for YourGPT power users.

import logoIcon from "./assets/credit-bar-logo.png";

export const brand = {
  name: "YGPTCreditBar",
  slug: "ygptcreditbar",
  domain: "chatbot.yourgpt.ai",

  colors: {
    // Core surfaces
    bg: "#F8FAFC",
    surface1: "#F1F5F9",
    surface2: "#E2E8F0",
    surface3: "#CBD5E1",

    // Borders
    border: "rgba(0,0,0,0.08)",
    borderSubtle: "rgba(0,0,0,0.04)",

    // Typography
    textPrimary: "#0F172A",
    textSecondary: "#475569",
    textMuted: "#94A3B8",

    // Brand
    primary: "#FF8A4C",
    primaryDark: "#E66D2D",
    primaryGlow: "rgba(255,138,76,0.18)",

    // Status
    success: "#22C55E",
    warning: "#FACC15",
    danger: "#FF4D4D",

    // Accent system
    orange: "#FF8A4C",
    amber: "#FACC15",
    green: "#22C55E",
    red: "#FF4D4D",
    blue: "#60A5FA",

    // Glass gradients
    glassTop: "rgba(255,255,255,0.06)",
    glassBottom: "rgba(255,255,255,0.02)",

    // Hero card
    heroGlow: "rgba(255,77,77,0.18)",
    heroBorder: "rgba(255,120,120,0.18)",
  },

  font: {
    display: '"SF Pro Display", "Inter", system-ui, sans-serif',
    body: '"SF Pro Text", "Inter", system-ui, sans-serif',
    mono: '"SF Mono", "JetBrains Mono", monospace',
  },

  radius: {
    sm: "6px",
    md: "10px",
    lg: "16px",
    xl: "22px",
    full: "9999px",
  },

  ease: {
    snap: "cubic-bezier(0.16, 1, 0.3, 1)",
    soft: "power3.out",
    smooth: "cubic-bezier(0.22, 1, 0.36, 1)",
  },

  durations: {
    fast: 0.28,
    in: 0.45,
    out: 0.3,
    hold: 1.8,
    slow: 2.4,
  },

  logos: {
    icon: logoIcon,
    dark: logoIcon,
    light: logoIcon,
  },

  logoMark: logoIcon,

  // macOS-style standalone app icon
  logoBoxed: true,

  defaultTheme: "light",

  tagline: "Your AI platform, always in view.",

  url: "chatbot.yourgpt.ai",

  // Intro typography
  introTitle: "Never lose sight\nof your limits.",
  introEmphasis: ["Never", "limits"],

  // Motion identity
  bgEffect: {
    kind: "gradient-orb",
    colors: ["rgba(255,138,76,0.10)", "rgba(255,77,77,0.08)", "rgba(96,165,250,0.05)"],
    blur: 120,
    opacity: 1,
  },

  // UI motion language
  motion: {
    floatingCards: true,
    glassmorphism: true,
    parallax: 'subtle',
    blurStrength: 24,
    iconBreathing: true,
    progressSweep: true,
  },

  // Product-specific visuals
  product: {
    platform: "macOS 12+",
    builtWith: ["Tauri", "Rust", "Vanilla JS"],
    style: "native-menu-bar",
    dockVisible: false,
    notificationStyle: "macOS-native",
  },

  scenes: {
    intro: {
      bg: "dark-gradient",
      spotlight: "orange",
      noise: true,
    },

    dashboard: {
      glass: true,
      floating: true,
      shadow: "soft",
    },

    notifications: {
      urgencyPulse: true,
      edgeGlow: "red",
    },

    outro: {
      minimal: true,
      centeredLogo: true,
      ambientGlow: true,
    },
  },
};
