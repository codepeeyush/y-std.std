// vite-plugin-sfx-bridge — minimal HTTP bridge between this studio and
// claude-studio's per-project audio store. The SfxPanel UI in src/lib/
// sfx-panel calls these endpoints to list available SFX, read the
// current track-sfx clips, and write back drag-adjusted clip times.
//
// Single source of truth: `<CLAUDE_STUDIO>/projects/<slug>/timeline.json`
// (the same file claude-studio's editor + exporter use). Edits here are
// picked up by claude-studio's filesystem watcher automatically.
//
// Endpoints:
//   GET  /api/sfx/:slug              → { files: [...], clips: [...] }
//   PUT  /api/sfx/:slug/clips        → body { clips } → writes back
//   GET  /api/sfx/:slug/asset/:name  → streams the mp3 file
//
// Files live at:
//   <CLAUDE_STUDIO>/projects/<slug>/assets/sfx/<name>.mp3
//   <CLAUDE_STUDIO>/projects/<slug>/timeline.json

import fs from 'node:fs';
import path from 'node:path';

const CLAUDE_STUDIO_ROOT = '/Users/s/drive/projects/personal/claude-studio';

function projectDir(slug) {
  return path.join(CLAUDE_STUDIO_ROOT, 'projects', slug);
}
function timelinePath(slug) {
  return path.join(projectDir(slug), 'timeline.json');
}
function sfxDir(slug) {
  return path.join(projectDir(slug), 'assets', 'sfx');
}

function readJson(p, fallback) {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return fallback; }
}

function listSfxFiles(slug) {
  const dir = sfxDir(slug);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter((f) => /\.(mp3|wav|m4a|ogg)$/i.test(f))
    .sort();
}

function readClips(slug) {
  const tl = readJson(timelinePath(slug), null);
  if (!tl) return [];
  const sfx = (tl.tracks || []).find((t) => t.id === 'track-sfx');
  return sfx?.clips ?? [];
}

function writeClips(slug, clips) {
  const tlPath = timelinePath(slug);
  const tl = readJson(tlPath, null);
  if (!tl) throw new Error(`No timeline.json for ${slug}`);
  let sfx = (tl.tracks || []).find((t) => t.id === 'track-sfx');
  if (!sfx) {
    sfx = { id: 'track-sfx', name: 'SFX', type: 'audio', color: '#00B4CC', clips: [], muted: false, volume: 1 };
    tl.tracks.push(sfx);
  }
  sfx.clips = clips;
  fs.writeFileSync(tlPath, JSON.stringify(tl, null, 2));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (c) => (data += c));
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

function send(res, status, body, headers = {}) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
  res.end(typeof body === 'string' ? body : JSON.stringify(body));
}

export default function sfxBridge() {
  return {
    name: 'sfx-bridge',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url || '';
        // GET /api/sfx/:slug
        let m = url.match(/^\/api\/sfx\/([^/?]+)\/?(\?.*)?$/);
        if (m && req.method === 'GET') {
          const slug = decodeURIComponent(m[1]);
          return send(res, 200, { files: listSfxFiles(slug), clips: readClips(slug) });
        }
        // PUT /api/sfx/:slug/clips
        m = url.match(/^\/api\/sfx\/([^/?]+)\/clips\/?(\?.*)?$/);
        if (m && (req.method === 'PUT' || req.method === 'POST')) {
          const slug = decodeURIComponent(m[1]);
          try {
            const body = await readBody(req);
            const { clips } = JSON.parse(body || '{}');
            if (!Array.isArray(clips)) return send(res, 400, { error: 'clips must be array' });
            writeClips(slug, clips);
            return send(res, 200, { ok: true, count: clips.length });
          } catch (e) {
            return send(res, 500, { error: String(e.message || e) });
          }
        }
        // GET /api/sfx/:slug/asset/:name → stream mp3
        m = url.match(/^\/api\/sfx\/([^/]+)\/asset\/([^/?]+)(\?.*)?$/);
        if (m && req.method === 'GET') {
          const slug = decodeURIComponent(m[1]);
          const name = decodeURIComponent(m[2]);
          const fp = path.join(sfxDir(slug), name);
          if (!fp.startsWith(sfxDir(slug)) || !fs.existsSync(fp)) {
            return send(res, 404, { error: 'not found' });
          }
          const ext = path.extname(name).toLowerCase();
          const mime =
            ext === '.mp3' ? 'audio/mpeg' :
            ext === '.wav' ? 'audio/wav' :
            ext === '.m4a' ? 'audio/mp4' :
            ext === '.ogg' ? 'audio/ogg' : 'application/octet-stream';
          res.setHeader('Content-Type', mime);
          res.setHeader('Cache-Control', 'no-cache');
          fs.createReadStream(fp).pipe(res);
          return;
        }
        next();
      });
    },
  };
}
