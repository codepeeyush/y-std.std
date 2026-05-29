#!/usr/bin/env node
// link-to-claude-studio — creates (or refreshes) a claude-studio project
// that points at one of this studio's animations served by `pnpm dev`.
//
// Usage:   node scripts/link-to-claude-studio.mjs <product>/<slug> [--port 5173]
//          node scripts/link-to-claude-studio.mjs <slug>            (defaults to yourgpt)
//          node scripts/link-to-claude-studio.mjs yourgpt/widget-voice-attachments
//
// What it does:
//   1. Reads studio/src/products/<product>/animations/<slug>/Animation.jsx and
//      pulls `duration={N}` out of the <Stage> JSX.
//   2. Writes ~/drive/projects/personal/claude-studio/projects/<slug>/
//      project.json with `videoUrl` =
//      http://localhost:<port>/p/<product>/animations/<slug>?kc=1
//      (The `videoUrl` field overrides `videoFile` in the get-video-url
//      handler — see claude-studio/electron/main.cjs.)
//   3. Adds an entry to claude-studio/projects.json (if not already there).
//   4. Preserves existing tracks / timeline.json — only touches metadata.
//
// After this you open the project in claude-studio; while `pnpm dev` is
// running here, the webview embeds the live animation and __kcControl is
// wired up automatically (see src/lib/stage.jsx headless mode).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STUDIO_ROOT = path.resolve(__dirname, '..');
const PRODUCTS_DIR = path.resolve(STUDIO_ROOT, 'src/products');
const DEFAULT_PRODUCT = 'yourgpt';
const CLAUDE_STUDIO_ROOT = '/Users/skyrockets/Library/Application Support/Y.Std';
const CLAUDE_PROJECTS_DIR = path.join(CLAUDE_STUDIO_ROOT, 'projects');
const CLAUDE_PROJECTS_INDEX = path.join(CLAUDE_STUDIO_ROOT, 'projects.json');

function parseArgs(argv) {
  const args = { product: null, slug: null, port: 5173, duration: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--port') args.port = Number(argv[++i]);
    else if (a === '--duration') args.duration = Number(argv[++i]);
    else if (!args.slug) {
      // Accept "<product>/<slug>" or bare "<slug>" (defaults to yourgpt).
      if (a.includes('/')) {
        const [p, s] = a.split('/');
        args.product = p;
        args.slug = s;
      } else {
        args.product = DEFAULT_PRODUCT;
        args.slug = a;
      }
    }
  }
  return args;
}

function slugToTitle(slug) {
  return slug
    .split('-')
    .map((s) => s[0].toUpperCase() + s.slice(1))
    .join(' ');
}

function extractDuration(animationSrc) {
  // Match `duration={N}` or `duration={N.NN}` in the Stage JSX.
  const m = animationSrc.match(/duration\s*=\s*\{\s*([0-9]+(?:\.[0-9]+)?)\s*\}/);
  return m ? parseFloat(m[1]) : null;
}

function main() {
  const { product, slug, port, duration: durationOverride } = parseArgs(process.argv.slice(2));
  if (!slug) {
    console.error('Usage: link-to-claude-studio <product>/<slug> [--port 5173] [--duration N]');
    console.error('       link-to-claude-studio <slug>            (defaults to yourgpt)');
    process.exit(1);
  }

  const animPath = path.join(PRODUCTS_DIR, product, 'animations', slug, 'Animation.jsx');
  if (!fs.existsSync(animPath)) {
    console.error(`No animation at ${animPath}`);
    process.exit(1);
  }
  const src = fs.readFileSync(animPath, 'utf8');
  const duration = durationOverride ?? extractDuration(src);
  if (duration == null) {
    console.error(`Could not find duration={N} in ${animPath}.\n` +
      `Pass --duration <seconds> to override (the animation may compute its duration).`);
    process.exit(1);
  }

  // Ensure claude-studio project folder exists.
  const projDir = path.join(CLAUDE_PROJECTS_DIR, slug);
  fs.mkdirSync(projDir, { recursive: true });
  fs.mkdirSync(path.join(projDir, 'assets', 'sfx'),   { recursive: true });
  fs.mkdirSync(path.join(projDir, 'assets', 'voice'), { recursive: true });
  fs.mkdirSync(path.join(projDir, 'assets', 'music'), { recursive: true });

  // ── project.json (metadata only) ─────────────────────────────────────
  // Read existing so we preserve `name` / `createdAt` if the user renamed.
  const projectJsonPath = path.join(projDir, 'project.json');
  let existingProject = {};
  if (fs.existsSync(projectJsonPath)) {
    try { existingProject = JSON.parse(fs.readFileSync(projectJsonPath, 'utf8')); } catch {}
  }

  // `?theme=dark` locks the iframe's theme — claude-studio's own theme
  // toggle can't reach our Studio's localStorage, so we pass it on the URL.
  // Most reels are designed for the dark palette; flip this default per
  // project later if a light reel needs it.
  const videoUrl = `http://localhost:${port}/p/${product}/animations/${slug}?kc=1&theme=dark`;
  const project = {
    id: slug,
    name: existingProject.name ?? slugToTitle(slug),
    duration,
    videoUrl,
    sourceType: 'linked',
    createdAt: existingProject.createdAt ?? new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  fs.writeFileSync(projectJsonPath, JSON.stringify(project, null, 2));

  // ── timeline.json (tracks + clips) ────────────────────────────────────
  // The studio reads tracks from here, NOT from project.json. Preserve any
  // existing timeline (so re-linking after a duration bump doesn't wipe
  // SFX/voice work). On first link, scaffold the canonical shape: locked
  // video track at index 0, plus empty SFX / Voice / Music tracks.
  const timelinePath = path.join(projDir, 'timeline.json');
  let timeline;
  if (fs.existsSync(timelinePath)) {
    try { timeline = JSON.parse(fs.readFileSync(timelinePath, 'utf8')); } catch {}
  }
  if (!timeline || !Array.isArray(timeline.tracks)) {
    timeline = {
      version: 1,
      duration,
      fps: 30,
      animationStart: 0,
      animationDuration: duration,
      tracks: [
        {
          id: 'track-video', name: 'Video', type: 'video', color: '#444',
          clips: [], muted: false, volume: 1, locked: true,
        },
        {
          id: 'track-sfx', name: 'SFX', type: 'audio', color: '#00B4CC',
          clips: [], muted: false, volume: 1,
        },
        {
          id: 'track-voice', name: 'Voice', type: 'audio', color: '#D97706',
          clips: [], muted: false, volume: 1,
        },
        {
          id: 'track-music', name: 'Music', type: 'audio', color: '#7C3AED',
          clips: [], muted: false, volume: 1,
        },
      ],
    };
  } else {
    // Re-link path — sync timeline-level duration / animationDuration to the
    // current Stage duration so the locked video block resizes correctly.
    timeline.duration          = Math.max(timeline.duration ?? 0, duration);
    timeline.animationDuration = duration;
    if (timeline.animationStart == null) timeline.animationStart = 0;
  }
  fs.writeFileSync(timelinePath, JSON.stringify(timeline, null, 2));

  // Update projects.json index if needed.
  let index = [];
  if (fs.existsSync(CLAUDE_PROJECTS_INDEX)) {
    try { index = JSON.parse(fs.readFileSync(CLAUDE_PROJECTS_INDEX, 'utf8')); } catch {}
  }
  const existingIdx = index.findIndex((p) => p.id === slug);
  const entry = {
    id: slug,
    name: project.name,
    type: 'linked',
    path: projDir,
  };
  if (existingIdx >= 0) index[existingIdx] = entry;
  else index.push(entry);
  fs.writeFileSync(CLAUDE_PROJECTS_INDEX, JSON.stringify(index, null, 2));

  console.log(`✔ Linked "${slug}" → claude-studio`);
  console.log(`  duration : ${duration}s`);
  console.log(`  videoUrl : ${videoUrl}`);
  console.log(`  proj dir : ${projDir}`);
  console.log('');
  console.log('Next:  pnpm dev   (here)   →   open claude-studio   →   select the project');
}

main();
