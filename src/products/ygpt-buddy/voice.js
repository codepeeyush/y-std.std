// YourGPT Buddy voice config — ElevenLabs TTS profile for product narration.
// Source of truth for any voiceover/TTS work on YourGPT Buddy animations.
// Sibling to brand.js (visuals) — this file owns audio identity.

export const voice = {
  // ── Provider ─────────────────────────────────────────────────────────────
  provider: 'elevenlabs',
  apiKeyEnv: 'ELEVENLABS_API_KEY',  // resolved from process.env at call time

  // ── Identity ─────────────────────────────────────────────────────────────
  voiceId:    'TX3LPaxmHKxFdv7VOQHJ',
  name:       'Liam',
  fullName:   'Liam — Energetic, Social Media Creator',
  category:   'premade',
  description: 'A young adult with energy and warmth — suitable for reels and shorts.',
  previewUrl: 'https://storage.googleapis.com/eleven-public-prod/premade/voices/TX3LPaxmHKxFdv7VOQHJ/63148076-6363-42db-aea8-31424308b92c.mp3',

  labels: {
    gender:      'male',
    age:         'young',
    accent:      'american',
    language:    'en',
    useCase:     'social_media',
    descriptive: 'confident',
  },

  // ── Generation defaults ──────────────────────────────────────────────────
  // Pulled from the voice's recommended settings. Override per-call as needed.
  modelId: 'eleven_multilingual_v2',  // best quality + emotion for product VO

  settings: {
    stability:        0.5,    // some variation, not robotic
    similarityBoost:  0.75,
    style:            0.0,    // bump to 0.25–0.35 for more dramatic delivery
    speed:            1.0,
    useSpeakerBoost:  true,
  },

  // Models confirmed to work with this voice
  supportedModels: [
    'eleven_multilingual_v2',
    'eleven_turbo_v2_5',
    'eleven_flash_v2_5',
    'eleven_v2_5_flash',
    'eleven_turbo_v2',
    'eleven_flash_v2',
    'eleven_v2_flash',
    'eleven_multilingual_v1',
  ],

  // Verified locales (English is primary; multilingual_v2 unlocks the rest)
  locales: [
    { lang: 'en', locale: 'en-US', accent: 'american' },
    { lang: 'de', locale: 'de-DE', accent: 'standard' },
    { lang: 'pt', locale: 'pt-BR', accent: 'standard' },
    { lang: 'cs', locale: 'cs-CZ', accent: 'standard' },
    { lang: 'pl', locale: 'pl-PL', accent: 'standard' },
    { lang: 'tr', locale: 'tr-TR', accent: 'standard' },
    { lang: 'hi', locale: 'hi-IN', accent: 'standard' },
  ],

  // ── Output format ────────────────────────────────────────────────────────
  output: {
    format:     'mp3_44100_192',  // 44.1kHz / 192kbps mp3 — claude-studio default
    sampleRate: 44100,
    bitrate:    192,
  },

  // ── Pronunciation overrides (apply to all YourGPT Buddy scripts) ─────────
  // If TTS mispronounces a token, write it as the "speak" form in the script.
  pronunciation: [
    { written: 'YourGPT Buddy', speak: 'Your G P T Buddy', note: 'Product name — GPT as single letters' },
    { written: 'YourGPT',      speak: 'Your G P T',     note: 'GPT as single letters "G P T"' },
    { written: 'yourGPT.ai',  speak: 'Your G P T dot ai' },
    { written: 'ChatGPT',     speak: 'Chat G P T' },
    { written: 'Gemini',      speak: 'JEM-in-eye' },
    { written: 'Claude',      speak: 'Claude',                note: 'Pronounced correctly out of the box' },
    { written: 'API',         speak: 'A P I' },
    { written: 'AI',          speak: 'A I' },
  ],

  // ── Tone direction (paste into prompt notes when generating) ─────────────
  delivery: {
    tone:     'confident, calm, fast — Stripe / Linear restraint; never hypey',
    pace:     '170–185 wpm — punchy launch cadence; let the product name and "Approve" land',
    emphasis: 'action verbs (talk, build, approve, jump in), the product name, the safety net',
  },
};
