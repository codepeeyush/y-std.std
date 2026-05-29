#!/usr/bin/env node
// Render the YGPTCreditBar overview voiceover via ElevenLabs.
// One MP3 per scene; named scene-NN-slug.mp3 with a leading start-time prefix
// so the files sort in the order they play.
//
//   ELEVENLABS_API_KEY=… node scripts/tts-creditbar-overview.mjs

import fs from 'node:fs';
import path from 'node:path';

const API_KEY = process.env.ELEVENLABS_API_KEY;
if (!API_KEY) {
  console.error('ELEVENLABS_API_KEY is not set. Aborting.');
  process.exit(1);
}

// Voice profile mirrors src/products/creditbar/voice.js
const VOICE_ID  = 'TX3LPaxmHKxFdv7VOQHJ';     // Liam
const MODEL_ID  = 'eleven_multilingual_v2';
const SETTINGS  = {
  stability:        0.5,
  similarity_boost: 0.75,
  style:            0.0,
  use_speaker_boost: true,
};
const OUTPUT_FORMAT = 'mp3_44100_192';

// Aligned with overview/Animation.jsx and research/voiceover.md.
// `start` is the scene's start time in seconds (used as filename prefix).
// Period pauses in Liam are ~0.8s each. For scenes with tight windows we use
// commas / colons instead to keep the spoken duration inside the scene.
const SCENES = [
  { n:  1, start:  0.0, slug: 'always-running',   text: 'Your A I business is always on. Every minute. Every second.' },
  { n:  2, start:  5.0, slug: 'channels',         text: 'Chatbots, voice agents, campaigns, all running in real time.' },
  { n:  3, start: 10.0, slug: 'problem',          text: "But there's a catch. You can't see the limit coming." },
  { n:  4, start: 15.0, slug: 'babysitting',      text: 'So you keep checking. And switching. And hoping nothing breaks.' },
  { n:  5, start: 20.5, slug: 'stops',            text: 'Until credits hit zero. Then everything stops. Customers wait.' },
  { n:  6, start: 26.0, slug: 'meet',             text: 'Meet Your G P T Credit Bar.' },
  { n:  7, start: 30.0, slug: 'lives-in-bar',     text: 'It lives in your Mac menu bar. Always visible. Always live.' },
  { n:  8, start: 35.0, slug: 'status-colors',    text: 'Green for good. Yellow for warning. Red, take action.' },
  { n:  9, start: 39.5, slug: 'one-click',        text: 'One click shows it all. Credits, voice, campaigns, chatbots, documents, webpages, team limits.' },
  { n: 10, start: 46.5, slug: 'risk-first',       text: 'Highest risk, always pinned to the top.' },
  { n: 11, start: 51.0, slug: 'notifications',    text: 'At 80, 95, or 100 percent, a notification finds you before it breaks.' },
  { n: 12, start: 56.5, slug: 'anywhere',         text: 'Even in Figma. On a call. Anywhere. You still know.' },
  { n: 13, start: 61.0, slug: 'multi-org',        text: 'Multiple orgs? Every alert names the client.' },
  { n: 14, start: 65.5, slug: 'outro',            text: "Your G P T Credit Bar. Your chatbot's heartbeat in your menu bar." },
];

const OUT_DIR = '/Users/skyrockets/Library/Application Support/Y.Std/projects/overview/assets/voice';
fs.mkdirSync(OUT_DIR, { recursive: true });

const ENDPOINT = `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}?output_format=${OUTPUT_FORMAT}`;

function fmt(start) {
  // Pad to 2 digits, with one decimal for half-seconds (e.g. "20.5").
  return start.toFixed(1).padStart(4, '0');
}

async function renderScene(scene) {
  const fileName = `${fmt(scene.start)}-scene${String(scene.n).padStart(2, '0')}-${scene.slug}.mp3`;
  const outPath  = path.join(OUT_DIR, fileName);

  process.stdout.write(`Scene ${String(scene.n).padStart(2, ' ')} (${fmt(scene.start)}s) → ${fileName} … `);

  const body = {
    text: scene.text,
    model_id: MODEL_ID,
    voice_settings: SETTINGS,
  };

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'xi-api-key':   API_KEY,
      'Content-Type': 'application/json',
      'Accept':       'audio/mpeg',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const msg = await res.text();
    console.error(`FAIL (${res.status})`);
    console.error(msg);
    return false;
  }

  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(outPath, buf);
  console.log(`${(buf.length / 1024).toFixed(0)} KB`);
  return true;
}

console.log(`Rendering ${SCENES.length} scene clips to:`);
console.log(`  ${OUT_DIR}\n`);

let okCount = 0;
for (const scene of SCENES) {
  const ok = await renderScene(scene);
  if (ok) okCount++;
  // Mild rate-limit politeness
  await new Promise(r => setTimeout(r, 250));
}

console.log(`\n✔ Rendered ${okCount}/${SCENES.length} clips.`);
console.log(`\nNext: open the "overview" project in Y.Std and drop each clip on the Voice track at its filename's start time (e.g. "20.5-scene05-stops.mp3" → start at 20.5 s).`);
