// Studio shell — editorial mono sidebar + outlet. Animation stages do NOT
// inherit chrome typography (the wrapper applies .studio-chrome only on the
// non-headless branch, and only the sidebar uses tiny mono — the outlet
// inherits but stages set their own fonts in scene-level styles).
import React, { useState, useEffect, useRef } from 'react';
import { Outlet, NavLink, useLocation, Link, useNavigate } from 'react-router-dom';
import {
  sharedAnimations,
  sharedComponents,
  productList,
  products,
} from './registry.js';

const SIDEBAR_W = 232;

function isHeadless() {
  if (typeof window === 'undefined') return false;
  try {
    const qs = new URLSearchParams(window.location.search);
    return qs.get('kc') === '1' || qs.get('headless') === '1';
  } catch { return false; }
}
function urlTheme() {
  if (typeof window === 'undefined') return null;
  try {
    const v = new URLSearchParams(window.location.search).get('theme');
    return v === 'dark' || v === 'light' ? v : null;
  } catch { return null; }
}

// Pick which product the sidebar focuses on. Priority order:
//   1. URL — when on /p/:product/..., that product is active
//   2. localStorage — last-selected product
//   3. 'yourgpt' if it exists, else first product alphabetically
function pickInitialProduct() {
  if (typeof window === 'undefined') return productList[0]?.slug || null;
  try {
    const m = window.location.pathname.match(/^\/p\/([^/]+)/);
    if (m && products[m[1]]) return m[1];
    const stored = localStorage.getItem('studio:activeProduct');
    if (stored && products[stored]) return stored;
  } catch {}
  if (products.yourgpt) return 'yourgpt';
  return productList[0]?.slug || null;
}

export function Studio() {
  const headless = isHeadless();
  const urlOverride = urlTheme();
  const location = useLocation();
  const [theme, setTheme] = useState(() => {
    if (urlOverride) return urlOverride;
    try {
      const v = localStorage.getItem('studio:theme');
      return v === 'dark' || v === 'light' ? v : 'light';
    } catch { return 'light'; }
  });
  useEffect(() => {
    if (urlOverride) return;
    try { localStorage.setItem('studio:theme', theme); } catch {}
  }, [theme, urlOverride]);
  const toggleTheme = () => setTheme((t) => (t === 'light' ? 'dark' : 'light'));

  // Active-product state — URL changes update it, dropdown changes update it.
  const [activeProduct, setActiveProduct] = useState(pickInitialProduct);
  useEffect(() => {
    const m = location.pathname.match(/^\/p\/([^/]+)/);
    if (m && products[m[1]] && m[1] !== activeProduct) {
      setActiveProduct(m[1]);
    }
  }, [location.pathname, activeProduct]);
  useEffect(() => {
    if (!activeProduct) return;
    try { localStorage.setItem('studio:activeProduct', activeProduct); } catch {}
  }, [activeProduct]);

  if (headless) {
    return (
      <div
        className="theme h-screen w-screen overflow-hidden relative"
        data-theme={theme}
        style={{ background: 'transparent' }}
      >
        <Outlet />
      </div>
    );
  }

  return (
    <div
      className="theme flex h-screen w-screen overflow-hidden"
      data-theme={theme}
      style={{ background: 'var(--chrome-bg)' }}
    >
      <Sidebar
        theme={theme}
        onToggleTheme={toggleTheme}
        activeProduct={activeProduct}
        onSelectProduct={setActiveProduct}
      />
      <main
        className="flex-1 min-w-0 min-h-0 relative"
        style={{ background: 'var(--chrome-bg)' }}
      >
        <Outlet />
      </main>
    </div>
  );
}

function Sidebar({ theme, onToggleTheme, activeProduct, onSelectProduct }) {
  const active = activeProduct ? products[activeProduct] : null;

  return (
    <aside
      className="studio-chrome flex flex-col shrink-0"
      style={{
        width: SIDEBAR_W,
        background: 'var(--chrome-bg)',
        color: 'var(--chrome-fg)',
        borderRight: '1px solid var(--chrome-line)',
      }}
    >
      {/* ── Header ──────────────────────────────────────────────── */}
      <div
        className="flex items-center justify-between h-12 px-4"
        style={{ borderBottom: '1px solid var(--chrome-line)' }}
      >
        <Link
          to="/"
          title="Home"
          aria-label="Home"
          className="chrome-home inline-flex items-center justify-center"
          style={{
            width: 22,
            height: 22,
            color: 'var(--chrome-strong)',
            textDecoration: 'none',
          }}
        >
          <HomeMark />
        </Link>
        <span
          className="display-italic"
          style={{
            fontSize: 18,
            lineHeight: 1,
            color: 'var(--chrome-strong)',
            paddingTop: 2,
          }}
        >
          studio
        </span>
      </div>

      {/* ── Product picker ───────────────────────────────────────── */}
      <ProductPicker
        active={active}
        onSelect={(slug) => onSelectProduct(slug)}
      />

      {/* ── Tree (Shared + active product only) ──────────────────── */}
      <nav
        className="flex-1 min-h-0 overflow-y-auto"
        style={{ paddingTop: 14, paddingBottom: 18 }}
      >
        <Section
          index="01"
          title="Shared"
          groups={[
            { label: 'Animations', items: sharedAnimations },
            { label: 'Components', items: sharedComponents },
          ]}
        />

        {active && (
          <Section
            key={active.slug}
            index="02"
            title={active.title}
            groups={[
              { label: 'Animations', items: active.animations },
              { label: 'Components', items: active.components },
            ]}
          />
        )}
      </nav>

      {/* ── Footer (theme toggle) ───────────────────────────────── */}
      <div
        className="flex items-center justify-between px-4 h-9"
        style={{ borderTop: '1px solid var(--chrome-line)' }}
      >
        <span
          className="eyebrow"
          style={{ color: 'var(--chrome-faint)' }}
        >
          theme
        </span>
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </div>
    </aside>
  );
}

// ── Section ────────────────────────────────────────────────────────
function Section({ index, title, groups }) {
  const visible = groups.filter((g) => g.items.length > 0);
  if (visible.length === 0) return null;

  return (
    <div style={{ marginBottom: 18 }}>
      <div
        className="flex items-baseline gap-2 px-4"
        style={{ marginBottom: 8 }}
      >
        <span
          className="eyebrow"
          style={{ color: 'var(--chrome-faint)' }}
        >
          {index}
        </span>
        <span
          className="eyebrow"
          style={{ color: 'var(--chrome-strong)', letterSpacing: '0.16em' }}
        >
          {title}
        </span>
      </div>
      {visible.map((g) => (
        <Group key={g.label} label={g.label} items={g.items} />
      ))}
    </div>
  );
}

function Group({ label, items }) {
  const location = useLocation();
  const someActive = items.some(
    (i) => location.pathname === i.path || location.pathname.startsWith(i.path + '/')
  );
  const [open, setOpen] = useState(someActive);

  useEffect(() => {
    if (someActive) setOpen(true);
  }, [someActive]);

  return (
    <div>
      <button
        onClick={() => setOpen((o) => !o)}
        className="chrome-group-toggle w-full flex items-center gap-2 px-4 py-1"
        style={{
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          color: 'var(--chrome-muted)',
          fontFamily: 'inherit',
          fontSize: 11,
          fontWeight: 500,
          letterSpacing: '0.02em',
          textAlign: 'left',
        }}
      >
        <Caret open={open} />
        <span>{label}</span>
        <span
          style={{
            marginLeft: 'auto',
            color: 'var(--chrome-faint)',
            fontSize: 10,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {String(items.length).padStart(2, '0')}
        </span>
      </button>
      {open && (
        <div
          style={{
            marginLeft: 16,
            borderLeft: '1px solid var(--chrome-line-soft)',
          }}
        >
          {items.map((item) => (
            <NavItem key={item.path} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}

// Module-scoped manifest cache so every NavItem shares one fetch.
let _thumbsPromise = null;
function loadThumbsManifest() {
  if (!_thumbsPromise) {
    _thumbsPromise = fetch('/thumbnails/manifest.json', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : {}))
      .catch(() => ({}));
  }
  return _thumbsPromise;
}

function NavItem({ item }) {
  const location = useLocation();
  // Active when viewing the animation OR any of its sub-routes (thumbnail/:id),
  // so the parent row stays highlighted while you're previewing a thumbnail.
  const active =
    location.pathname === item.path ||
    location.pathname.startsWith(item.path + '/');
  const [thumbs, setThumbs] = useState(null);
  const [thumbsOpen, setThumbsOpen] = useState(false);

  // Fetch the manifest for every animation row (not gated on active) so the
  // dropdown affordance always shows when thumbnails exist. The manifest
  // promise is module-cached, so this triggers exactly one network call.
  useEffect(() => {
    if (item.kind !== 'animation') return;
    let cancelled = false;
    loadThumbsManifest().then((m) => {
      if (!cancelled) setThumbs(m[item.slug] || []);
    });
    return () => { cancelled = true; };
  }, [item.kind, item.slug]);

  const hasThumbs = !!thumbs && thumbs.length > 0;

  // Auto-open the dropdown when the user is viewing one of the thumbnails.
  useEffect(() => {
    if (hasThumbs && location.pathname.startsWith(item.path + '/thumbnail/')) {
      setThumbsOpen(true);
    }
  }, [hasThumbs, location.pathname, item.path]);

  return (
    <>
      <div
        style={{
          display: 'flex',
          alignItems: 'stretch',
          marginLeft: -1,
          borderLeft: active
            ? '1px solid var(--chrome-accent)'
            : '1px solid transparent',
        }}
      >
        <NavLink
          to={item.path}
          title={item.title}
          className="chrome-nav-item"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '4px 6px 4px 12px',
            color: active ? 'var(--chrome-strong)' : 'var(--chrome-muted)',
            fontFamily: 'inherit',
            fontSize: 11,
            fontWeight: active ? 500 : 400,
            textDecoration: 'none',
            letterSpacing: '-0.005em',
            flex: 1,
            minWidth: 0,
          }}
        >
          <span
            className="chrome-nav-dot"
            style={{
              width: 3,
              height: 3,
              borderRadius: '50%',
              background: active ? 'var(--chrome-accent)' : 'var(--chrome-faint)',
              flexShrink: 0,
            }}
          />
          <span
            style={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              flex: 1,
              minWidth: 0,
            }}
          >
            {item.title.toLowerCase()}
          </span>
        </NavLink>
        {hasThumbs && (
          <button
            type="button"
            onClick={() => setThumbsOpen((o) => !o)}
            aria-label={`${thumbsOpen ? 'Hide' : 'Show'} thumbnails`}
            aria-expanded={thumbsOpen}
            className="chrome-thumb-toggle"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '0 10px 0 6px',
              background: 'transparent',
              border: 'none',
              color: 'var(--chrome-faint)',
              cursor: 'pointer',
              fontFamily: "'JetBrains Mono', ui-monospace, monospace",
              fontSize: 9,
              letterSpacing: '0.18em',
              fontVariantNumeric: 'tabular-nums',
              textTransform: 'uppercase',
            }}
          >
            <span>{String(thumbs.length).padStart(2, '0')}</span>
            <svg
              width="8"
              height="8"
              viewBox="0 0 10 10"
              fill="none"
              aria-hidden="true"
              style={{
                transform: thumbsOpen ? 'rotate(180deg)' : 'none',
                transition: 'transform 160ms ease',
              }}
            >
              <path d="M2.5 4 L5 6.5 L7.5 4" stroke="currentColor" strokeWidth="1.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}
      </div>
      {hasThumbs && thumbsOpen && (
        <Thumbs items={thumbs} basePath={item.path} slug={item.slug} />
      )}
    </>
  );
}

// Thumbnails listed inline under the active animation row. Each is a
// route inside the studio (basePath + /thumbnail/:id) that loads the
// 1280×720 HTML in the stage area via an iframe.
function Thumbs({ items, basePath, slug }) {
  const location = useLocation();
  return (
    <div
      style={{
        marginLeft: 12,
        paddingLeft: 10,
        marginTop: 2,
        marginBottom: 6,
        borderLeft: '1px dashed var(--chrome-line-soft)',
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
      }}
    >
      <div
        style={{
          fontFamily: "'JetBrains Mono', ui-monospace, monospace",
          fontSize: 9,
          letterSpacing: '0.2em',
          textTransform: 'uppercase',
          color: 'var(--chrome-faint)',
          padding: '4px 6px 4px 8px',
          fontWeight: 500,
        }}
      >
        Thumbnails
      </div>
      {items.map((t, i) => {
        const path = `${basePath}/thumbnail/${t.id}`;
        const isActive = location.pathname === path;
        return (
          <NavLink
            key={t.id || i}
            to={path}
            title={t.title}
            className="chrome-thumb-row"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '4px 6px 4px 8px',
              color: isActive ? 'var(--chrome-strong)' : 'var(--chrome-muted)',
              fontFamily: 'inherit',
              fontSize: 10.5,
              fontWeight: isActive ? 500 : 400,
              textDecoration: 'none',
              letterSpacing: '-0.005em',
              borderRadius: 3,
              background: isActive ? 'var(--chrome-hover)' : 'transparent',
            }}
          >
            <span
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 9,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: isActive ? 'var(--chrome-accent)' : 'var(--chrome-faint)',
                fontVariantNumeric: 'tabular-nums',
                width: 14,
                flexShrink: 0,
              }}
            >
              {String(i + 1).padStart(2, '0')}
            </span>
            <span
              style={{
                flex: 1,
                minWidth: 0,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {(t.tag || t.title).toLowerCase()}
            </span>
          </NavLink>
        );
      })}
      <a
        href={`/thumbnails/${slug}/`}
        target="_blank"
        rel="noreferrer"
        className="chrome-thumb-row"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '4px 6px 4px 8px',
          color: 'var(--chrome-faint)',
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 9,
          letterSpacing: '0.16em',
          textTransform: 'uppercase',
          textDecoration: 'none',
          borderRadius: 3,
          marginTop: 2,
        }}
        title="Open gallery in a new tab"
      >
        <span style={{ flex: 1 }}>Open gallery ↗</span>
      </a>
    </div>
  );
}

// ── Glyphs ─────────────────────────────────────────────────────────
function HomeMark() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path
        d="M2 7 L7 2.5 L12 7 V11.5 H2 Z"
        stroke="currentColor"
        strokeWidth="1"
        fill="none"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Caret({ open }) {
  return (
    <svg
      width="8"
      height="8"
      viewBox="0 0 8 8"
      style={{
        flexShrink: 0,
        transform: open ? 'rotate(90deg)' : 'none',
        transition: 'transform 160ms ease',
      }}
      aria-hidden="true"
    >
      <path d="M2.5 2 L5.5 4 L2.5 6" stroke="currentColor" strokeWidth="1" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ── Product picker ─────────────────────────────────────────────────
//
// Dropdown that selects which product the sidebar focuses on. Click the
// trigger → menu of all products. Picking one updates the active state
// and navigates to that product's root (`/p/<slug>`).
function ProductPicker({ active, onSelect }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  const handlePick = (slug) => {
    setOpen(false);
    onSelect(slug);
    navigate(`/p/${slug}`);
  };

  return (
    <div
      ref={ref}
      className="relative px-3 py-2"
      style={{ borderBottom: '1px solid var(--chrome-line)' }}
    >
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="chrome-product-trigger w-full flex items-center gap-2 px-2 py-1.5"
        style={{
          background: open ? 'var(--chrome-hover)' : 'transparent',
          border: '1px solid var(--chrome-line)',
          borderRadius: 4,
          cursor: 'pointer',
          fontFamily: 'inherit',
          color: 'var(--chrome-strong)',
          textAlign: 'left',
        }}
      >
        {active?.brand?.logoMark ? (
          <img
            src={active.brand.logoMark}
            alt=""
            aria-hidden="true"
            style={{
              width: 16, height: 16, objectFit: 'contain',
              flexShrink: 0,
            }}
          />
        ) : (
          <span
            style={{
              width: 6, height: 6, borderRadius: '50%',
              background: 'var(--chrome-faint)',
              flexShrink: 0,
            }}
          />
        )}
        <span
          className="truncate"
          style={{
            fontSize: 12,
            fontWeight: 500,
            letterSpacing: '-0.005em',
          }}
        >
          {active?.title || 'Select product'}
        </span>
        <svg
          width="10" height="10" viewBox="0 0 10 10"
          aria-hidden="true"
          style={{
            marginLeft: 'auto', flexShrink: 0,
            color: 'var(--chrome-muted)',
            transform: open ? 'rotate(180deg)' : 'none',
            transition: 'transform 160ms ease',
          }}
        >
          <path d="M2.5 4 L5 6.5 L7.5 4" stroke="currentColor" strokeWidth="1.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute left-3 right-3 mt-1 p-1 z-50"
          style={{
            top: '100%',
            background: 'var(--chrome-bg)',
            border: '1px solid var(--chrome-line)',
            borderRadius: 6,
            boxShadow: '0 6px 24px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.06)',
          }}
        >
          {productList.map((p) => {
            const isActive = active?.slug === p.slug;
            return (
              <button
                key={p.slug}
                role="menuitem"
                onClick={() => handlePick(p.slug)}
                className="chrome-product-item w-full flex items-center gap-2 px-2 py-1.5"
                style={{
                  background: isActive ? 'var(--chrome-hover)' : 'transparent',
                  border: 'none',
                  borderRadius: 4,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  fontSize: 12,
                  fontWeight: isActive ? 500 : 400,
                  color: isActive ? 'var(--chrome-strong)' : 'var(--chrome-fg)',
                  textAlign: 'left',
                }}
              >
                {p.brand?.logoMark && (
                  <img
                    src={p.brand.logoMark}
                    alt=""
                    aria-hidden="true"
                    style={{
                      width: 16, height: 16, objectFit: 'contain',
                      flexShrink: 0,
                    }}
                  />
                )}
                <span className="truncate" style={{ flex: 1 }}>
                  {p.title}
                </span>
                <span
                  style={{
                    fontSize: 10,
                    color: 'var(--chrome-faint)',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {String(p.animations.length + p.components.length).padStart(2, '0')}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Theme toggle (lt · dk) ─────────────────────────────────────────
function ThemeToggle({ theme, onToggle }) {
  return (
    <div
      role="group"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        fontFamily: 'inherit',
        fontSize: 10,
        letterSpacing: '0.18em',
        textTransform: 'uppercase',
      }}
    >
      <button
        onClick={() => theme !== 'light' && onToggle()}
        className="chrome-theme-btn"
        style={{
          background: 'transparent',
          border: 'none',
          padding: 0,
          color: theme === 'light' ? 'var(--chrome-strong)' : 'var(--chrome-faint)',
          fontFamily: 'inherit',
          fontSize: 'inherit',
          letterSpacing: 'inherit',
          textTransform: 'inherit',
          fontWeight: theme === 'light' ? 500 : 400,
          cursor: 'pointer',
        }}
        aria-label="Light mode"
      >
        lt
      </button>
      <span
        style={{
          width: 1,
          height: 8,
          background: 'var(--chrome-line)',
          display: 'inline-block',
        }}
        aria-hidden="true"
      />
      <button
        onClick={() => theme !== 'dark' && onToggle()}
        className="chrome-theme-btn"
        style={{
          background: 'transparent',
          border: 'none',
          padding: 0,
          color: theme === 'dark' ? 'var(--chrome-strong)' : 'var(--chrome-faint)',
          fontFamily: 'inherit',
          fontSize: 'inherit',
          letterSpacing: 'inherit',
          textTransform: 'inherit',
          fontWeight: theme === 'dark' ? 500 : 400,
          cursor: 'pointer',
        }}
        aria-label="Dark mode"
      >
        dk
      </button>
    </div>
  );
}
