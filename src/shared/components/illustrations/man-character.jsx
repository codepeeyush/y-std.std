// ────────────────────────────────────────────────────────────────────────
// ManCharacter — flat-illustrated business man (90×90 viewBox).
//
// The source SVG was drawn flat with only the *visible* parts of the body
// filled in (cuff slivers, not full hands). So we don't try to rotate
// hands as separate parts — instead we animate things that actually have
// full geometry to move:
//
//   #character          (whole-body translate / rotate / scale)
//   ├── #legs-feet      (static)
//   ├── #torso          (breathe scaleY pulse + cuff fragments stay attached)
//   └── #head           (tilt, nod, shake)
//        ├── #eye-left  (blink — scaleY squish)
//        ├── #eye-right (blink — scaleY squish)
//        └── #mouth     (static)
//
// Poses move the *whole body* + head together to imply gestures the
// illustration can't draw (e.g. point-left = body leans + head tilts;
// wave = body sways yoyo). When you have an SVG with separable arms /
// hands, swap that in and we can revive shoulder-pivot rotations.
// ────────────────────────────────────────────────────────────────────────
import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

const STYLE = `
.cls-0 {fill:#F4CA9D;}
.cls-1 {fill:#34404E;}
.cls-2 {fill:#2D2E30;}
.cls-3 {fill:#303A44;}
.cls-4 {fill:#2A2C2D;}
.cls-5 {fill:#E5B788;}
.cls-6 {fill:#3A3128;}
.cls-7 {fill:#2D2F32;}
.cls-8 {fill:#403833;}
.cls-9  {fill:none;stroke:#3A3128;stroke-width:0.5;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:10;}
.cls-10 {fill:none;stroke:#3A3128;stroke-width:0.5;stroke-linecap:round;stroke-miterlimit:10;}
.cls-11 {fill:none;stroke:#3A3128;stroke-width:0.5;stroke-miterlimit:10;}
.cls-12 {fill:none;stroke:#3A3128;stroke-width:0.5;stroke-linecap:round;stroke-miterlimit:10;}
.cls-13 {fill:none;stroke:#3A3128;stroke-width:0.5;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:10;}
.cls-14 {fill:none;stroke:#3A3128;stroke-width:0.5;stroke-miterlimit:10;}
.cls-15 {fill:none;stroke:#332725;stroke-width:0.5;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:10;}
.cls-16 {fill:none;stroke:#2D2727;stroke-width:0.5;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:10;}
`;

// Each pose is a target transform for the head and the whole body.
// GSAP tweens FROM the previous values TO these on a `pose` change.
// Some poses also kick a yoyo loop (wave / nod) for repeated motion.
const POSES = {
  idle:        { head: { rotate: 0   }, body: { x: 0,  y: 0,  rotate: 0  } },
  wave:        { head: { rotate: 0   }, body: { x: 0,  y: 0,  rotate: 0  } }, // body sways via yoyo
  'point-left':{ head: { rotate: -8  }, body: { x: -8, y: 0,  rotate: -2 } },
  'point-right':{ head:{ rotate: 8   }, body: { x: 8,  y: 0,  rotate: 2  } },
  'thumbs-up': { head: { rotate: 4   }, body: { x: 0,  y: -3, rotate: 0  } }, // tiny hop
  confused:    { head: { rotate: -12 }, body: { x: 0,  y: 0,  rotate: 0  } },
  nod:         { head: { rotate: 0   }, body: { x: 0,  y: 0,  rotate: 0  } }, // head pulses via yoyo
  shake:       { head: { rotate: 0   }, body: { x: 0,  y: 0,  rotate: 0  } }, // head wags via yoyo
};

export function ManCharacter({ pose = 'idle', scale = 1, style }) {
  const bodyRef     = useRef(null);   // whole #character group — body-wide moves
  const headRef     = useRef(null);
  const torsoRef    = useRef(null);
  const eyeLeftRef  = useRef(null);
  const eyeRightRef = useRef(null);

  // ── Continuous idle loops: breathing scale on the torso + periodic blink.
  useEffect(() => {
    const tweens = [];
    if (torsoRef.current) {
      tweens.push(
        gsap.to(torsoRef.current, {
          scaleY: 1.02,
          scaleX: 0.995,
          duration: 2.0,
          yoyo: true,
          repeat: -1,
          ease: 'sine.inOut',
          transformOrigin: '50% 100%',
        })
      );
    }
    const eyes = [eyeLeftRef.current, eyeRightRef.current].filter(Boolean);
    if (eyes.length) {
      const blink = gsap.timeline({ repeat: -1, repeatDelay: 2.6 });
      blink
        .to(eyes, { scaleY: 0.08, duration: 0.07, ease: 'power2.in', transformOrigin: '50% 50%' })
        .to(eyes, { scaleY: 1,    duration: 0.10, ease: 'power2.out' });
      tweens.push(blink);
    }
    return () => { tweens.forEach(t => t.kill()); };
  }, []);

  // ── Pose change: tween head + whole body to target values.
  //    Some poses layer a yoyo loop on top for repeated motion.
  useEffect(() => {
    const target = POSES[pose] || POSES.idle;
    const dur = 0.45;
    const ease = 'back.out(1.6)';
    const tweens = [];

    if (headRef.current) {
      tweens.push(gsap.to(headRef.current, {
        rotation: target.head.rotate,
        duration: dur, ease,
      }));
    }
    if (bodyRef.current) {
      tweens.push(gsap.to(bodyRef.current, {
        x: target.body.x, y: target.body.y, rotation: target.body.rotate,
        duration: dur, ease,
        transformOrigin: '50% 100%',
      }));
    }

    // Wave: whole body sways back-and-forth a few times — implies a wave.
    if (pose === 'wave' && bodyRef.current) {
      tweens.push(gsap.to(bodyRef.current, {
        rotation: 5,
        duration: 0.4,
        yoyo: true,
        repeat: 5,
        ease: 'sine.inOut',
        delay: dur,
        transformOrigin: '50% 100%',
      }));
    }
    // Nod: head pulses up-down a few times after settling.
    if (pose === 'nod' && headRef.current) {
      tweens.push(gsap.to(headRef.current, {
        rotation: 10,
        duration: 0.30,
        yoyo: true,
        repeat: 3,
        ease: 'sine.inOut',
        delay: dur,
      }));
    }
    // Shake: head wags side-to-side a few times.
    if (pose === 'shake' && headRef.current) {
      tweens.push(gsap.to(headRef.current, {
        rotation: 8,
        duration: 0.18,
        yoyo: true,
        repeat: 5,
        ease: 'sine.inOut',
        delay: dur,
      }));
    }

    return () => { tweens.forEach(t => t.kill()); };
  }, [pose]);

  return (
    <svg
      viewBox="0 0 90 90"
      width={90 * scale}
      height={90 * scale}
      style={{ display: 'block', ...style }}
      xmlns="http://www.w3.org/2000/svg"
    >
      <style>{STYLE}</style>

      <g id="character" ref={bodyRef}>
        {/* ─── LEGS + FEET ─── */}
        <g id="legs-feet">
          <path className="cls-1" d="m39.7 53.9-1.3 29.9 5.5 0.4 1.3-24.4h1l2.1 24.4 5.3-0.3-1.5-30s-3.6-0.6-6.2-0.6c-2.8 0-6.2 0.6-6.2 0.6z" />
          <path className="cls-0" d="m38.8 83.9c-0.2 0.7-0.7 3-0.7 3h5.7l-0.4-2.8-4.6-0.2z" />
          <path className="cls-0" d="m48.6 84.1-0.3 2.9h6.1l-0.8-3-5 0.1z" />
          <path className="cls-6" d="m37.6 86.9h6.3l-0.1 1.3h-5.9z" />
          <path className="cls-6" d="m48.2 86.9h6.4l-0.2 1.3h-6.1z" />
          <path className="cls-10" d="m38.9 84.4c1 0.2 2.1 1 2.1 2.5" />
          <path className="cls-11" d="m43.5 84.2c-1 0.2-2.5 1.4-2.5 2.8" />
          <path className="cls-12" d="m49.1 84.1c0.8 0.2 2 1.4 2.1 2.8" />
          <path className="cls-13" d="m53.5 84.4c-0.9 0-2.3 0.9-2.3 2.5" />
          <path className="cls-3"  d="m43.5 58.4c0.5 1 1 1.4 2.2 1.4 1.3 0 2.2-0.4 2.7-1.4" />
          <path className="cls-14" d="m43.9 58.4c0.5 0.7 1.2 1.2 1.8 1.2 0.9 0 1.9-0.3 2.3-0.9" />
        </g>

        {/* ─── TORSO — suit body, lapels, tie, plus the cuff fragments
              (kept here as part of the torso since they're not full hands) ─── */}
        <g id="torso" ref={torsoRef}>
          {/* visible cuff slivers (don't move independently) */}
          <path className="cls-0" d="m35.1 49.9v3.9c0 1.2 0.9 1.8 1.8 1.8 0.8 0 1.7-0.5 1.7-1.8v-3.9h-3.5z" />
          <path className="cls-0" d="m53.4 49.9v3.9c0.2 1.9 1.7 1.9 2.3 1.6 0.9-0.3 1-0.9 1-1.8v-3.7h-3.3z" />
          {/* suit body + shadows + lapels + tie */}
          <path className="cls-1" d="m47.7 30.5 6.4 0.2c1.5 0.1 3.1 0.6 3.1 2.3v17.1h-4.1l-0.4 4.7-6.9 0.3-7.2-0.4-0.1-4.6h-3.7s-0.1-16.1 0.1-17.5c0.3-1.3 1.9-1.9 3.2-1.9l6-0.2h3.6z" />
          <path className="cls-4" d="m44.1 30.5c-0.2 0.6-3.7 5.9-3.7 5.9h2.1l-3.3 7.3h3.5c-0.1 2.9-1.1 9.7-1.1 9.7 0.9 0.5 3.4 0.6 4.1 0.6 1.2 0 3.4-0.5 3.9-0.4l1 1 0.8 0.3c-1.3-4.2-2.4-11-2.4-18.2l-1.3-6.2c-0.3 1.9-3.6 1.9-3.6 0z" />
          <path className="cls-1" d="m47.7 30.5 3.8 5.9h-2.2l3.4 7.3h-3.7l1.4 9.8 1.1 1.4 1.8-0.2-0.2-4.7h4.1l-0.1-16.9c0-1.5-1.3-2.3-3.2-2.4l-6.2-0.2z" />
          <path className="cls-1" d="m43.9 30.6-3.5 5.8 2.1 0.2-3.3 7.1h3.4l-1 9.8-1.6 1.6-1.4-0.4 0.1-4.6h-3.9l0.1-17.1c0-1.5 1.9-2.3 3.2-2.3l5.8-0.1z" />
          <path className="cls-7" d="m43.1 39.4 1.9-0.4 3.3 0.4-0.2-0.5-3-0.4-1.7 0.3z" />
        </g>

        {/* ─── HEAD — hair, face, ears, nose, eyes, mouth ─── */}
        <g id="head" ref={headRef} style={{ transformOrigin: '45px 22px' }}>
          <path className="cls-2" d="m33.8 8c1.1-2.4 3.9-6 9.4-6.1 4.3-0.1 7.9-0.3 8.4 3.6 1-0.9 2.8-0.8 3.8 0.2 2.1 2.1 3.5 9.7 0.8 14.1l-22.4 0.2c-1.5-4.3-2.1-8.6 0-12z" />
          <path className="cls-0" d="m47.7 26.9c0 0.3-0.1 3.6-0.1 3.6 0 1.3-3.5 1.9-3.5-0.1v-3.5h3.6z" />
          <path className="cls-0" d="m54.5 19.5v-6.5c-0.1-1.5-1.2-1.6-2.2-0.6l-1 0.7c-0.7 0-1.6-0.5-1.7-1.6-2.5 2.5-4.5 4.8-8.6 4.9-2 0-5.2 1.1-5.2 1.1v6.7c0 2.2 0.8 2.7 2.6 2.7h13.3c1.4 0 2.8-0.4 2.8-2.3v-2.3c0.4 0.3 2.3 0.5 2.3-1.3 0-1.6-1.5-2.1-2.3-1.5z" />
          <path className="cls-5" d="m45 18.7c-0.8 0-1.5 0.6-1.5 1.4s0.7 1.5 1.5 1.5 1.4-0.6 1.4-1.4c0-0.9-0.7-1.5-1.4-1.5z" />
          <path className="cls-0" d="m36.1 19.7c-0.8-0.7-2.7-0.4-2.7 1.3 0 1.9 2.1 1.9 2.7 1.4v-2.7z" />
          <path className="cls-0" d="m54.5 19.7c0.8-0.6 2.3-0.2 2.3 1.4 0 1.7-1.9 1.8-2.3 1.3v-2.7z" />
          <path className="cls-2" d="m35.8 17.5c1.3-0.5 3-1 5.4-1.1 3.4 0 5.4-1.4 8.3-4.7l0.3-2.1-0.6-4.1-13.4 1.1-1.6 7.7 1.6 3.2z" />
          <path className="cls-2" d="m49.5 10.7 0.8 1.7 0.7 0.1c0.8-0.3 1.8-1.5 3-1.4l1.9-0.3-0.7-3.3-4.2-1.1-1.5 4.3z" />

          <g id="eye-left" ref={eyeLeftRef} style={{ transformOrigin: '39.5px 18.7px' }}>
            <path className="cls-8" d="m39.5 17.6c-0.7-0.1-1.4 0.4-1.4 1.1s0.5 1.2 1.1 1.2c0.7 0 1.2-0.5 1.2-1.2 0-0.5-0.4-1-0.9-1.1z" />
          </g>
          <g id="eye-right" ref={eyeRightRef} style={{ transformOrigin: '50.8px 18.7px' }}>
            <path className="cls-8" d="m50.8 17.5c-0.6 0-1.3 0.6-1.4 1.1 0 0.7 0.6 1.2 1.2 1.2 0.7 0 1.1-0.5 1.1-1.2 0.1-0.5-0.4-1-0.9-1.1z" />
          </g>

          <g id="mouth">
            <path className="cls-9"  d="m40.5 24.7c0.7-0.9 2.2-1.5 4.4-1.5 2 0 3.7 0.5 4.6 1.3" />
            <path className="cls-7"  d="m43.1 26h3.8v3.5h-3.8z" />
            <path className="cls-15" d="m40.5 24.7c0.5-0.6 1.9-1.5 4.4-1.5" />
            <path className="cls-16" d="m49.5 24.5c-0.6-0.6-2.1-1.2-4.4-1.3" />
          </g>
        </g>
      </g>
    </svg>
  );
}

export default ManCharacter;
