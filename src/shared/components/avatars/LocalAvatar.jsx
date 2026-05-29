// LocalAvatar — picks one of 9 hand-drawn portrait stickers (transparent
// PNGs in ./local/, face-focused crops). Mirrors DiceBearAvatar's API so
// the two are drop-in interchangeable.
//
// Usage:
//   <LocalAvatar seed="maya" size={56} />            // hash → stable pick
//   <LocalAvatar name="priya" size={48} />           // explicit by name
//   <LocalAvatar index={3} size={48} bg="#eef0f4" /> // explicit by index
//   <LocalAvatar seed="diego" size={40} shape="square" />
//
// Pass `bg` for a coloured plate behind the sticker (transparent by default
// to let the underlying chat surface show through). `shape` defaults to
// 'circle'; switch to 'square' for the rounded-rect plate look.
import React from 'react';

import arjun  from './local/arjun.png';
import vikram from './local/vikram.png';
import rohan  from './local/rohan.png';
import priya  from './local/priya.png';
import anaya  from './local/anaya.png';
import meera  from './local/meera.png';
import aarav  from './local/aarav.png';
import karan  from './local/karan.png';
import aditya from './local/aditya.png';

// Locally-cached randomuser.me portraits, gender-corrected per first
// name. Pre-downloaded so renders are offline-stable and we don't hit
// the CDN on every paint. Names not in this map fall back to fetching
// from randomuser.me (still gender-corrected via NAME_GENDER below).
//
// Indian first-names (priya/anaya/meera/arjun/etc.) are kept here for
// backward-compat with older project files; new chats should use the
// Western names below (emma/olivia/james/etc.) instead.
import mayaJpg    from './randomuser/maya.jpg';
import priyaJpg   from './randomuser/priya.jpg';
import anayaJpg   from './randomuser/anaya.jpg';
import meeraJpg   from './randomuser/meera.jpg';
import sarahJpg   from './randomuser/sarah.jpg';
import arjunJpg   from './randomuser/arjun.jpg';
import vikramJpg  from './randomuser/vikram.jpg';
import rohanJpg   from './randomuser/rohan.jpg';
import aaravJpg   from './randomuser/aarav.jpg';
import karanJpg   from './randomuser/karan.jpg';
import adityaJpg  from './randomuser/aditya.jpg';
import diegoJpg   from './randomuser/diego.jpg';
import theoJpg    from './randomuser/theo.jpg';
import kenjiJpg   from './randomuser/kenji.jpg';
import marcusJpg  from './randomuser/marcus.jpg';
import adrianJpg  from './randomuser/adrian.jpg';
import alexJpg    from './randomuser/alex.jpg';
import jordanJpg  from './randomuser/jordan.jpg';
// Western name pool — preferred for new chats / animations.
import emmaJpg      from './randomuser/emma.jpg';
import oliviaJpg    from './randomuser/olivia.jpg';
import sophiaJpg    from './randomuser/sophia.jpg';
import avaJpg       from './randomuser/ava.jpg';
import miaJpg       from './randomuser/mia.jpg';
import charlotteJpg from './randomuser/charlotte.jpg';
import ameliaJpg    from './randomuser/amelia.jpg';
import ellaJpg      from './randomuser/ella.jpg';
import lilyJpg      from './randomuser/lily.jpg';
import graceJpg     from './randomuser/grace.jpg';
import jamesJpg     from './randomuser/james.jpg';
import liamJpg      from './randomuser/liam.jpg';
import noahJpg      from './randomuser/noah.jpg';
import masonJpg     from './randomuser/mason.jpg';
import ethanJpg     from './randomuser/ethan.jpg';
import henryJpg     from './randomuser/henry.jpg';
import danielJpg    from './randomuser/daniel.jpg';
import williamJpg   from './randomuser/william.jpg';
import owenJpg      from './randomuser/owen.jpg';
import calebJpg     from './randomuser/caleb.jpg';
import lucasJpg     from './randomuser/lucas.jpg';
import ryanJpg      from './randomuser/ryan.jpg';

// First-name → cached portrait. Lookup uses the first word of the
// seed/name (lower-cased), so "Maya", "Maya Okafor", and "maya" all
// share the same portrait.
const LOCAL_PORTRAITS = {
  // Western pool — preferred
  emma: emmaJpg,        olivia: oliviaJpg,    sophia: sophiaJpg,
  ava: avaJpg,          mia: miaJpg,          charlotte: charlotteJpg,
  amelia: ameliaJpg,    ella: ellaJpg,        lily: lilyJpg,
  grace: graceJpg,
  james: jamesJpg,      liam: liamJpg,        noah: noahJpg,
  mason: masonJpg,      ethan: ethanJpg,      henry: henryJpg,
  daniel: danielJpg,    william: williamJpg,  owen: owenJpg,
  caleb: calebJpg,      lucas: lucasJpg,      ryan: ryanJpg,
  // Existing pool (already-Western or non-Indian)
  maya:    mayaJpg,     sarah:   sarahJpg,
  diego:   diegoJpg,    theo:    theoJpg,
  kenji:   kenjiJpg,    marcus:  marcusJpg,
  adrian:  adrianJpg,   alex:    alexJpg,     jordan:  jordanJpg,
  // Indian pool — kept for backward-compat with older animation files
  priya:   priyaJpg,    anaya:   anayaJpg,    meera:   meeraJpg,
  arjun:   arjunJpg,    vikram:  vikramJpg,   rohan:   rohanJpg,
  aarav:   aaravJpg,    karan:   karanJpg,    aditya:  adityaJpg,
};

// First-name → gender for the randomuser API ('men' or 'women'). Names
// not in this map fall back to deterministic hash-bit selection (which
// can pick wrong-gender for unknown names, so we add common ones here).
const NAME_GENDER = {
  // Female (Western)
  emma: 'women',  olivia: 'women',  sophia: 'women',  ava: 'women',
  mia: 'women',   charlotte: 'women', amelia: 'women', ella: 'women',
  lily: 'women',  grace: 'women',   maya: 'women',    sarah: 'women',
  // Female (Indian, backward-compat)
  priya: 'women', anaya: 'women',   meera: 'women',
  // Male (Western)
  james: 'men',   liam: 'men',      noah: 'men',      mason: 'men',
  ethan: 'men',   henry: 'men',     daniel: 'men',    william: 'men',
  owen: 'men',    caleb: 'men',     lucas: 'men',     ryan: 'men',
  diego: 'men',   theo: 'men',      kenji: 'men',     marcus: 'men',
  adrian: 'men',  alex: 'men',      jordan: 'men',
  // Male (Indian, backward-compat)
  arjun: 'men',   vikram: 'men',    rohan: 'men',
  aarav: 'men',   karan: 'men',     aditya: 'men',
};

// Order matters — `LOCAL_AVATAR_NAMES[i]` is the name of `AVATARS[i]`. Hash-by-seed
// picks an index into this list, so reordering changes which seed maps to which
// face.
export const LOCAL_AVATAR_NAMES = [
  'arjun', 'vikram', 'rohan',
  'priya', 'anaya',  'meera',
  'aarav', 'karan',  'aditya',
];

const AVATARS_BY_NAME = {
  arjun, vikram, rohan,
  priya, anaya,  meera,
  aarav, karan,  aditya,
};

const AVATARS = LOCAL_AVATAR_NAMES.map((n) => AVATARS_BY_NAME[n]);
export const LOCAL_AVATAR_COUNT = AVATARS.length;

// FNV-1a 32-bit hash — small, deterministic, no deps. Maps a seed string
// to a stable index in [0, AVATARS.length).
function hashSeed(seed) {
  let h = 0x811c9dc5;
  const s = String(seed);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

export function pickLocalAvatarIndex(seed) {
  return hashSeed(seed) % AVATARS.length;
}

export function LocalAvatar({
  seed = 'Anonymous',
  name,
  index,
  size = 40,
  bg = 'transparent',
  shape = 'circle',
  className = '',
  alt,
  ...rest
}) {
  // Route to randomuser.me portraits, gender-corrected per first name.
  // Step 1: extract the first word of seed/name (lowercased).
  // Step 2: prefer a locally-cached portrait if we've pre-downloaded
  //         one for that first name.
  // Step 3: otherwise compute a randomuser URL with the right gender
  //         (NAME_GENDER lookup, or hash-bit fallback for unknown).
  //
  // Key precedence: explicit `name` (even if it isn't one of the legacy
  // PNG file names) > `index` > `seed`. The old logic only honoured
  // `name` when it matched an entry in AVATARS_BY_NAME, which broke for
  // every Western name like 'emma' / 'james' — the lookup fell through
  // to the default seed 'Anonymous' and every avatar showed the same
  // portrait.
  const keyForHash =
    name != null      ? String(name) :
    index != null     ? `idx:${index}` :
                        String(seed);
  const firstName = keyForHash.trim().toLowerCase().split(/\s+/)[0];
  const h         = hashSeed(firstName);   // hash on first name so variants share
  const cached    = LOCAL_PORTRAITS[firstName];
  const gender    = NAME_GENDER[firstName] || ((h & 1) ? 'men' : 'women');
  const idx100    = (h >>> 1) % 100;
  const src       = cached
    || `https://randomuser.me/api/portraits/${gender}/${idx100}.jpg`;

  const radius = shape === 'square' ? Math.round(size * 0.22) : '50%';
  return (
    <div
      className={`shrink-0 ${className}`}
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        overflow: 'hidden',
        background: bg,
      }}
      {...rest}
    >
      <img
        src={src}
        alt={alt ?? name ?? String(seed)}
        width={size}
        height={size}
        draggable={false}
        style={{ width: '100%', height: '100%', display: 'block', objectFit: 'cover' }}
      />
    </div>
  );
}
