// SfxPanel — minimal in-studio SFX timeline.
//
// Lives below the PlaybackBar inside Stage. Reads/writes
// `claude-studio/projects/<slug>/timeline.json` (track-sfx) via the
// vite-plugin-sfx-bridge so claude-studio is the single source of truth.
//
// Surface:
//   • library row — files in claude-studio/projects/<slug>/assets/sfx/
//     click → adds a clip at the current playhead
//   • track row — placed clips drawn proportional to Stage duration
//     drag a clip horizontally to move it; double-click to delete
//   • playback — useSfxScheduler plays each clip at its startTime when
//     Stage.playing is true; cancels on pause/seek
//
// Slug detection: parses /animations/<slug> from window.location.

import React from 'react';
import { useTimeline } from '@lib/stage';

function getSlug() {
  if (typeof window === 'undefined') return null;
  const m = window.location.pathname.match(/\/animations\/([^/?]+)/);
  return m ? decodeURIComponent(m[1]) : null;
}

// ── Audio scheduler ───────────────────────────────────────────────────
// Single hook that owns one HTMLAudioElement per clip, schedules play()
// at clip.startTime when Stage.playing flips on, and pauses everything
// on stop or large seek. Re-syncs on any time delta > 0.1s (= seek).
function useSfxScheduler(slug, clips) {
  const { time, playing, duration } = useTimeline();
  const audios = React.useRef(new Map());     // clipId -> Audio
  const timeouts = React.useRef([]);
  const scheduledAtRef = React.useRef(null);  // last `time` we scheduled against
  const wasPlayingRef = React.useRef(false);

  // Preload audios per clip; drop any that no longer exist.
  React.useEffect(() => {
    if (!slug) return;
    const seen = new Set();
    for (const clip of clips) {
      seen.add(clip.id);
      const fname = clip.src.split('/').pop();
      const url = `/api/sfx/${encodeURIComponent(slug)}/asset/${encodeURIComponent(fname)}`;
      let a = audios.current.get(clip.id);
      if (!a) {
        a = new Audio(url);
        a.preload = 'auto';
        audios.current.set(clip.id, a);
      } else if (a.src && !a.src.endsWith(encodeURIComponent(fname))) {
        // src changed (clip swapped to a different file) → reload
        a.src = url;
      }
      a.volume = clip.volume ?? 0.7;
    }
    for (const [id, a] of audios.current) {
      if (!seen.has(id)) {
        a.pause();
        audios.current.delete(id);
      }
    }
  }, [slug, clips]);

  // Schedule on play state changes + clip mutations + large seek.
  // For tiny per-frame `time` updates we bail early so we don't reset
  // the schedule 60 times a second.
  React.useEffect(() => {
    const wasPlaying = wasPlayingRef.current;
    wasPlayingRef.current = playing;

    const lastSched = scheduledAtRef.current;
    const seek = lastSched != null && Math.abs(time - lastSched) > 0.1;
    const playToggled = wasPlaying !== playing;

    // No-op on small time progression
    if (!playToggled && !seek && lastSched != null) return;

    // Clear pending schedules + audible audio
    for (const id of timeouts.current) clearTimeout(id);
    timeouts.current = [];
    for (const a of audios.current.values()) {
      if (!a.paused) { a.pause(); a.currentTime = 0; }
    }

    if (!playing) {
      scheduledAtRef.current = null;
      return;
    }

    scheduledAtRef.current = time;

    for (const clip of clips) {
      const start = clip.startTime;
      const end = start + (clip.duration || 0);
      const offset = start - time;
      if (offset >= 0 && start < duration) {
        const id = setTimeout(() => {
          const a = audios.current.get(clip.id);
          if (!a) return;
          try { a.currentTime = 0; a.play().catch(() => {}); } catch {}
        }, offset * 1000);
        timeouts.current.push(id);
      } else if (offset > -clip.duration && time < end) {
        const a = audios.current.get(clip.id);
        if (a) {
          try { a.currentTime = -offset; a.play().catch(() => {}); } catch {}
        }
      }
    }

    return () => {
      for (const id of timeouts.current) clearTimeout(id);
      timeouts.current = [];
    };
  }, [playing, time, clips, duration]);
}

// ── SfxPanel ──────────────────────────────────────────────────────────
export function SfxPanel() {
  const { time, duration, setTime } = useTimeline();
  const slug = React.useMemo(getSlug, []);
  const [files, setFiles] = React.useState([]);
  const [clips, setClips] = React.useState([]);
  const [loaded, setLoaded] = React.useState(false);
  const trackRef = React.useRef(null);
  const [drag, setDrag] = React.useState(null); // { clipId, originX, originStart }

  // Load on mount
  React.useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    fetch(`/api/sfx/${encodeURIComponent(slug)}`)
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return;
        setFiles(d.files || []);
        setClips(d.clips || []);
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
    return () => { cancelled = true; };
  }, [slug]);

  // Persist to claude-studio's timeline.json on every mutation
  const persist = React.useCallback((next) => {
    setClips(next);
    if (!slug) return;
    fetch(`/api/sfx/${encodeURIComponent(slug)}/clips`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clips: next }),
    }).catch(() => {});
  }, [slug]);

  // Add a clip at the current playhead from a library file
  const addClipFromFile = React.useCallback((filename) => {
    const id = `sfx-ui-${Date.now().toString(36)}`;
    // We don't know the file's intrinsic duration without probing it.
    // Probe via an Audio element, then add when metadata is ready.
    const probe = new Audio(`/api/sfx/${encodeURIComponent(slug)}/asset/${encodeURIComponent(filename)}`);
    probe.addEventListener('loadedmetadata', () => {
      const dur = Number.isFinite(probe.duration) ? probe.duration : 0.5;
      const next = [...clips, {
        id, name: filename.replace(/\.[^.]+$/, ''),
        src: `assets/sfx/${filename}`,
        startTime: Math.max(0, Math.min(duration - 0.05, time)),
        duration: dur,
        sourceDuration: dur,
        volume: 0.7,
        trimIn: 0,
      }].sort((a, b) => a.startTime - b.startTime);
      persist(next);
    }, { once: true });
  }, [clips, time, duration, persist, slug]);

  // Drag a clip horizontally
  const onClipMouseDown = (e, clip) => {
    e.preventDefault();
    setDrag({ clipId: clip.id, originX: e.clientX, originStart: clip.startTime });
  };
  React.useEffect(() => {
    if (!drag) return;
    const onMove = (e) => {
      if (!trackRef.current) return;
      const rect = trackRef.current.getBoundingClientRect();
      const dx = e.clientX - drag.originX;
      const ratio = dx / rect.width;
      const newStart = Math.max(0, Math.min(duration, drag.originStart + ratio * duration));
      setClips((prev) => prev.map((c) => c.id === drag.clipId ? { ...c, startTime: newStart } : c));
    };
    const onUp = () => {
      setClips((prev) => {
        const sorted = [...prev].sort((a, b) => a.startTime - b.startTime);
        // persist on release, not every move
        if (slug) {
          fetch(`/api/sfx/${encodeURIComponent(slug)}/clips`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ clips: sorted }),
          }).catch(() => {});
        }
        return sorted;
      });
      setDrag(null);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [drag, duration, slug]);

  const removeClip = (clipId) => {
    persist(clips.filter((c) => c.id !== clipId));
  };

  // Seek by clicking empty timeline area
  const onTrackClick = (e) => {
    if (drag) return;
    if (!trackRef.current) return;
    if (e.target !== e.currentTarget) return;
    const rect = trackRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    setTime(Math.max(0, Math.min(duration, x * duration)));
  };

  useSfxScheduler(slug, clips);

  if (!slug) return null;

  return (
    <div
      style={{
        width: '100%',
        background: '#0d0d0e',
        borderTop: '1px solid hsl(0 0% 100% / 0.06)',
        color: 'hsl(0 0% 88%)',
        fontFamily: 'Inter, system-ui, sans-serif',
        flexShrink: 0,
      }}
    >
      {/* Library — files in assets/sfx/ */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '6px 12px',
        fontSize: 11,
        color: 'hsl(0 0% 60%)',
        borderBottom: '1px solid hsl(0 0% 100% / 0.04)',
        overflowX: 'auto',
        whiteSpace: 'nowrap',
      }}>
        <span style={{ flexShrink: 0, opacity: 0.5, fontFamily: 'SF Mono, ui-monospace, monospace' }}>SFX</span>
        {!loaded && <span style={{ opacity: 0.4 }}>loading…</span>}
        {loaded && files.length === 0 && (
          <span style={{ opacity: 0.4 }}>
            no files in claude-studio/projects/{slug}/assets/sfx/
          </span>
        )}
        {files.map((f) => (
          <button
            key={f}
            onClick={() => addClipFromFile(f)}
            title={`Add at ${time.toFixed(2)}s`}
            style={{
              flexShrink: 0,
              padding: '3px 9px',
              borderRadius: 999,
              border: '1px solid hsl(0 0% 100% / 0.10)',
              background: 'hsl(0 0% 100% / 0.04)',
              color: 'hsl(0 0% 88%)',
              fontSize: 11,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            + {f.replace(/\.[^.]+$/, '')}
          </button>
        ))}
      </div>

      {/* Track */}
      <div
        ref={trackRef}
        onClick={onTrackClick}
        style={{
          position: 'relative',
          height: 40,
          background: '#111114',
          cursor: drag ? 'grabbing' : 'crosshair',
          userSelect: 'none',
        }}
      >
        {/* Playhead */}
        <div style={{
          position: 'absolute',
          top: 0, bottom: 0,
          left: `${(time / duration) * 100}%`,
          width: 1,
          background: 'hsl(0 90% 60%)',
          pointerEvents: 'none',
        }} />

        {/* Clips */}
        {clips.map((clip) => {
          const left = (clip.startTime / duration) * 100;
          const width = Math.max(0.3, (clip.duration / duration) * 100);
          return (
            <div
              key={clip.id}
              onMouseDown={(e) => onClipMouseDown(e, clip)}
              onDoubleClick={() => removeClip(clip.id)}
              title={`${clip.name} — drag to move, double-click to delete`}
              style={{
                position: 'absolute',
                top: 6, bottom: 6,
                left: `${left}%`,
                width: `${width}%`,
                minWidth: 4,
                borderRadius: 4,
                background: 'hsl(190 70% 45% / 0.7)',
                border: '1px solid hsl(190 80% 55%)',
                color: '#fff',
                fontSize: 10,
                fontFamily: 'SF Mono, ui-monospace, monospace',
                padding: '0 6px',
                display: 'flex',
                alignItems: 'center',
                overflow: 'hidden',
                whiteSpace: 'nowrap',
                cursor: drag?.clipId === clip.id ? 'grabbing' : 'grab',
                boxShadow: drag?.clipId === clip.id ? '0 0 0 1px #fff' : 'none',
              }}
            >
              {clip.name}
            </div>
          );
        })}
      </div>
    </div>
  );
}
