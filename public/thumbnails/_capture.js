// _capture.js — drops a floating "Export" button onto any thumbnail page.
// Click → menu with 1× / 2× / 3× → captures the .thumb element via the
// html-to-image library, downloads a PNG sized at 1280×720 × scale.
//
// Wire it up by adding to each thumbnail HTML:
//   <script src="/thumbnails/_capture.js"></script>
//
// The button auto-hides during capture so it doesn't appear in the export.
// Skipped inside iframes (so the in-studio preview stays clean).

(function () {
  if (typeof window === 'undefined') return;

  const LIB_SRC = 'https://cdn.jsdelivr.net/npm/html-to-image@1.11.13/dist/html-to-image.js';

  // Load html-to-image once, then init the UI.
  const s = document.createElement('script');
  s.src = LIB_SRC;
  s.onload = init;
  document.head.appendChild(s);

  function init() {
    const thumb = document.querySelector('.thumb');
    if (!thumb || !window.htmlToImage) return;

    const wrap = document.createElement('div');
    wrap.id = '__cap_root';
    wrap.dataset.html2canvasIgnore = 'true';
    wrap.innerHTML = `
      <style>
        #__cap_root {
          position: fixed;
          bottom: 18px;
          right: 18px;
          z-index: 999999;
          font-family: 'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, monospace;
          color: rgba(255, 255, 255, 0.92);
          user-select: none;
        }
        #__cap_root * { box-sizing: border-box; }
        #__cap_btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 9px 13px;
          background: rgba(20, 20, 22, 0.85);
          border: 1px solid rgba(255, 255, 255, 0.10);
          border-radius: 8px;
          color: inherit;
          font-family: inherit;
          font-size: 11px;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          font-weight: 500;
          cursor: pointer;
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          box-shadow: 0 1px 2px rgba(0,0,0,0.3), 0 12px 28px rgba(0,0,0,0.22);
          transition: background 140ms ease, border-color 140ms ease;
        }
        #__cap_btn:hover {
          background: rgba(28, 28, 30, 0.92);
          border-color: rgba(255, 255, 255, 0.18);
        }
        #__cap_btn svg { display: block; }
        #__cap_btn .__chev {
          transition: transform 160ms ease;
          opacity: 0.7;
        }
        #__cap_root.open #__cap_btn .__chev { transform: rotate(180deg); }
        #__cap_menu {
          display: none;
          position: absolute;
          right: 0;
          bottom: calc(100% + 6px);
          min-width: 168px;
          background: rgba(18, 18, 20, 0.94);
          border: 1px solid rgba(255, 255, 255, 0.10);
          border-radius: 10px;
          padding: 4px;
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          box-shadow: 0 1px 2px rgba(0,0,0,0.4), 0 16px 48px rgba(0,0,0,0.32);
        }
        #__cap_root.open #__cap_menu { display: block; }
        .__cap_item {
          display: flex;
          width: 100%;
          align-items: center;
          gap: 10px;
          padding: 9px 11px;
          border: none;
          background: transparent;
          color: inherit;
          font-family: inherit;
          font-size: 11px;
          letter-spacing: 0.04em;
          text-transform: none;
          font-weight: 500;
          cursor: pointer;
          border-radius: 6px;
          text-align: left;
        }
        .__cap_item:hover { background: rgba(255, 255, 255, 0.06); }
        .__cap_item .__sz {
          margin-left: auto;
          color: rgba(255, 255, 255, 0.45);
          font-size: 10px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
        }
        .__cap_item.busy { opacity: 0.55; cursor: progress; }
      </style>
      <button id="__cap_btn" type="button" aria-haspopup="menu" aria-expanded="false">
        <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M3 11 V13 H13 V11" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M8 2 V10 M5 7 L8 10 L11 7" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span>Export</span>
        <svg class="__chev" width="9" height="9" viewBox="0 0 10 10" fill="none" aria-hidden="true">
          <path d="M2.5 4 L5 6.5 L7.5 4" stroke="currentColor" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
      <div id="__cap_menu" role="menu">
        <button class="__cap_item" data-scale="1" role="menuitem">
          <span>1× — 1280 × 720</span>
          <span class="__sz">Standard</span>
        </button>
        <button class="__cap_item" data-scale="2" role="menuitem">
          <span>2× — 2560 × 1440</span>
          <span class="__sz">Retina</span>
        </button>
        <button class="__cap_item" data-scale="3" role="menuitem">
          <span>3× — 3840 × 2160</span>
          <span class="__sz">4K-ish</span>
        </button>
      </div>
    `;
    document.body.appendChild(wrap);

    const btn = wrap.querySelector('#__cap_btn');
    const menu = wrap.querySelector('#__cap_menu');

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      wrap.classList.toggle('open');
      btn.setAttribute('aria-expanded', wrap.classList.contains('open'));
    });
    document.addEventListener('mousedown', (e) => {
      if (!wrap.contains(e.target)) {
        wrap.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });

    wrap.querySelectorAll('.__cap_item').forEach((item) => {
      item.addEventListener('click', async () => {
        const scale = parseInt(item.dataset.scale, 10) || 1;
        item.classList.add('busy');
        try {
          await exportAt(scale);
        } finally {
          item.classList.remove('busy');
          wrap.classList.remove('open');
          btn.setAttribute('aria-expanded', 'false');
        }
      });
    });
  }

  // Capture .thumb at the requested scale (pixelRatio) and download as PNG.
  // Hides the export UI during capture so it doesn't appear in the export.
  async function exportAt(scale) {
    const thumb = document.querySelector('.thumb');
    if (!thumb) return;

    const ui = document.getElementById('__cap_root');
    const prevDisplay = ui ? ui.style.display : null;
    if (ui) ui.style.display = 'none';

    try {
      const dataUrl = await window.htmlToImage.toPng(thumb, {
        pixelRatio: scale,
        cacheBust: true,
        // Match the canvas dims exactly to avoid letterboxing.
        width: thumb.offsetWidth,
        height: thumb.offsetHeight,
        style: {
          transform: 'none',
        },
      });
      downloadDataUrl(dataUrl, fileNameFor(scale));
    } catch (err) {
      console.error('Capture failed:', err);
      alert('Export failed — check the browser console.');
    } finally {
      if (ui) ui.style.display = prevDisplay || '';
    }
  }

  // Derive a sensible filename from the URL path:
  //   /thumbnails/email-chatbot/e.html  →  email-chatbot-e-2x.png
  function fileNameFor(scale) {
    const m = window.location.pathname.match(/\/thumbnails\/([^/]+)\/([^/]+)\.html?$/i);
    const slug = m ? m[1] : 'thumbnail';
    const variant = m ? m[2] : 'preview';
    return `${slug}-${variant}-${scale}x.png`;
  }

  function downloadDataUrl(dataUrl, filename) {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
})();
