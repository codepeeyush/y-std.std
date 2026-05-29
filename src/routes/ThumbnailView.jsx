// ThumbnailView — embeds a 1280×720 thumbnail HTML page inside the stage,
// scaled to fit the available area. Routed at:
//
//   /shared/animations/:slug/thumbnail/:thumbId
//   /p/:product/animations/:slug/thumbnail/:thumbId
//
// Each thumbnail is just a static HTML file under
// studio/public/thumbnails/<slug>/<thumbId>.html. We iframe it and apply
// a CSS transform: scale() so it fills the StagePane without scrollbars
// while preserving the 16:9 aspect ratio.

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';

const W = 1280;
const H = 720;

export function ThumbnailView() {
  const { slug, thumbId } = useParams();
  const url = `/thumbnails/${slug}/${thumbId}.html`;
  const wrapRef = useRef(null);
  const [scale, setScale] = useState(0);

  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const update = () => {
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      if (!w || !h) return;
      setScale(Math.min(w / W, h / H));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      ref={wrapRef}
      className="absolute inset-0"
      style={{
        background: '#000',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <iframe
        title={`Thumbnail ${thumbId}`}
        src={url}
        style={{
          width: W,
          height: H,
          border: 0,
          transform: scale ? `scale(${scale})` : 'scale(0)',
          transformOrigin: 'center',
          flexShrink: 0,
          background: '#000',
        }}
      />
    </div>
  );
}
