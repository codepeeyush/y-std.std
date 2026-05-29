// DiceBear avatar — pulls a notionists-style portrait from the public API,
// stable per seed.
import React from 'react';

const DICEBEAR_BASE = 'https://api.dicebear.com/9.x';

export function DiceBearAvatar({
  seed = 'Anonymous',
  size = 40,
  style = 'notionists',
  bg = '#f0f0f0',
  className = '',
  ...rest
}) {
  const url = `${DICEBEAR_BASE}/${style}/svg?seed=${encodeURIComponent(seed)}&size=${size}&backgroundColor=${bg.replace('#', '')}&radius=50`;
  return (
    <div
      className={`shrink-0 ${className}`}
      style={{ width: size, height: size, borderRadius: '50%', overflow: 'hidden', background: bg }}
      {...rest}
    >
      <img src={url} alt={seed} width={size} height={size} style={{ display: 'block' }} />
    </div>
  );
}
