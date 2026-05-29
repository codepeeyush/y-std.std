// File-manager browse view. Editorial mono with one serif italic moment for
// the page title. Hairline borders, no shadows, generous whitespace.
//
//   /                                Shared + each product (as folders)
//   /shared                          Animations + Components (as folders)
//   /shared/animations               leaf cards
//   /shared/components               leaf cards
//   /p/:product                      Animations + Components (+ Design System)
//   /p/:product/animations           leaf cards
//   /p/:product/components           leaf cards
import React from 'react';
import { useLocation, NavLink, Link } from 'react-router-dom';
import {
  sharedAnimations,
  sharedComponents,
  products,
  productList,
} from '../registry.js';

export function BrowseView() {
  const { pathname } = useLocation();
  const segs = pathname.split('/').filter(Boolean);
  const view = resolveView(segs);

  if (!view) return <Empty label="Nothing here." />;

  return (
    <div
      className="absolute inset-0 overflow-y-auto studio-chrome"
      style={{ background: 'var(--chrome-bg)', color: 'var(--chrome-fg)' }}
    >
      <div style={{ maxWidth: 1080, margin: '0 auto', padding: '32px 40px 64px' }}>
        <Breadcrumb segs={segs} />

        {/* ── Title block ────────────────────────────────────── */}
        <div style={{ marginTop: 24, marginBottom: 32 }}>
          <h1
            className="display-italic"
            style={{
              fontSize: 44,
              lineHeight: 1.05,
              color: 'var(--chrome-strong)',
              margin: 0,
            }}
          >
            {view.title.toLowerCase()}
          </h1>
          {view.subtitle && (
            <p
              style={{
                marginTop: 10,
                marginBottom: 0,
                fontSize: 11,
                lineHeight: 1.5,
                letterSpacing: '0.01em',
                color: 'var(--chrome-muted)',
              }}
            >
              {view.subtitle}
            </p>
          )}
          {view.count != null && (
            <div
              className="eyebrow"
              style={{
                marginTop: 14,
                color: 'var(--chrome-faint)',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {String(view.count).padStart(3, '0')} items
            </div>
          )}
        </div>

        {/* ── Grid ───────────────────────────────────────────── */}
        {view.items.length === 0 ? (
          <Empty label={`Nothing in ${view.title.toLowerCase()} yet.`} />
        ) : (
          <div
            style={{
              display: 'grid',
              gap: 10,
              gridTemplateColumns: view.kind === 'folders'
                ? 'repeat(auto-fill, minmax(240px, 1fr))'
                : 'repeat(auto-fill, minmax(220px, 1fr))',
            }}
          >
            {view.items.map((item, i) => (
              <Card key={item.path || item.href} item={item} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── view resolution ────────────────────────────────────────────────
function resolveView(segs) {
  if (segs.length === 0) {
    const items = [
      folderItem('Shared', '/shared', sharedAnimations.length + sharedComponents.length, 'cross-product blocks'),
      ...productList.map((p) => ({
        ...folderItem(
          p.title,
          `/p/${p.slug}`,
          p.animations.length + p.components.length,
          p.brand?.domain || 'product module'
        ),
        logoMark: p.brand?.logoMark || null,
      })),
    ];
    return {
      title: 'studio',
      subtitle: 'Animation modules. Pick a folder.',
      count: items.length,
      kind: 'folders',
      items,
    };
  }
  if (segs.length === 1 && segs[0] === 'shared') {
    const items = [
      folderItem('Animations', '/shared/animations', sharedAnimations.length, 'reusable scenes'),
    ];
    if (sharedComponents.length > 0) {
      items.push(folderItem('Components', '/shared/components', sharedComponents.length, 'ui primitives'));
    }
    return {
      title: 'shared',
      subtitle: 'Cross-product building blocks.',
      kind: 'folders',
      items,
    };
  }
  if (segs.length === 2 && segs[0] === 'shared') {
    const list = segs[1] === 'animations' ? sharedAnimations : segs[1] === 'components' ? sharedComponents : null;
    if (!list) return null;
    return {
      title: segs[1],
      subtitle: `Shared ${segs[1]}.`,
      count: list.length,
      kind: segs[1],
      items: list.map((entry) => leafItem(entry, segs[1] === 'animations' ? 'animation' : 'component')),
    };
  }
  if (segs.length === 2 && segs[0] === 'p') {
    const p = products[segs[1]];
    if (!p) return null;
    const items = [
      folderItem('Animations', `/p/${p.slug}/animations`, p.animations.length, 'videos & reusable scenes'),
      folderItem('Components', `/p/${p.slug}/components`, p.components.length, 'product-specific primitives'),
    ];
    if (p.brand?.designSystem) {
      items.push(externalItem('Design System', p.brand.designSystem, p.brand.domain || 'brand reference'));
    }
    return {
      title: p.title,
      subtitle: p.brand?.domain ? `Product · ${p.brand.domain}` : 'Product module.',
      kind: 'folders',
      items,
    };
  }
  if (segs.length === 3 && segs[0] === 'p') {
    const p = products[segs[1]];
    if (!p) return null;
    const list = segs[2] === 'animations' ? p.animations : segs[2] === 'components' ? p.components : null;
    if (!list) return null;
    return {
      title: segs[2],
      subtitle: `${p.title} ${segs[2]}.`,
      count: list.length,
      kind: segs[2],
      items: list.map((entry) => leafItem(entry, segs[2] === 'animations' ? 'animation' : 'component')),
    };
  }
  return null;
}

function folderItem(label, path, count, hint) {
  return { kind: 'folder', label, path, count, hint };
}
function leafItem(entry, type) {
  return {
    kind: 'leaf',
    label: entry.title,
    path: entry.path,
    slug: entry.slug,
    type,
  };
}
function externalItem(label, href, hint) {
  return { kind: 'external', label, href, hint };
}

// ── breadcrumb ─────────────────────────────────────────────────────
function Breadcrumb({ segs }) {
  const crumbs = [{ label: 'studio', path: '/' }];
  let acc = '';
  for (let i = 0; i < segs.length; i++) {
    acc += '/' + segs[i];
    let label = segs[i];
    if (segs[i] === 'p' && segs[i + 1]) {
      acc += '/' + segs[i + 1];
      label = (products[segs[i + 1]]?.title || segs[i + 1]).toLowerCase();
      i++;
    } else if (segs[i] === 'shared') {
      label = 'shared';
    } else {
      label = segs[i];
    }
    crumbs.push({ label, path: acc });
  }

  const parent = crumbs.length > 1 ? crumbs[crumbs.length - 2] : null;

  return (
    <div className="flex items-center gap-3 flex-wrap" style={{ color: 'var(--chrome-muted)' }}>
      {parent && (
        <NavLink
          to={parent.path}
          aria-label={`Back to ${parent.label}`}
          title={`Back to ${parent.label}`}
          className="chrome-back inline-flex items-center justify-center"
          style={{
            width: 24,
            height: 24,
            color: 'var(--chrome-strong)',
            textDecoration: 'none',
            flexShrink: 0,
          }}
        >
          <BackArrow />
        </NavLink>
      )}
      <div className="flex items-center gap-2 flex-wrap eyebrow">
      {crumbs.map((c, i) => {
        const last = i === crumbs.length - 1;
        return (
          <React.Fragment key={c.path}>
            {i > 0 && <span style={{ color: 'var(--chrome-faint)' }}>·</span>}
            {last ? (
              <span style={{ color: 'var(--chrome-strong)', letterSpacing: '0.16em' }}>{c.label}</span>
            ) : (
              <NavLink
                to={c.path}
                style={{
                  color: 'var(--chrome-muted)',
                  textDecoration: 'none',
                  letterSpacing: 'inherit',
                  textTransform: 'inherit',
                }}
              >
                {c.label}
              </NavLink>
            )}
          </React.Fragment>
        );
      })}
      </div>
    </div>
  );
}

function BackArrow() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path
        d="M9 3.5 L5 7 L9 10.5"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// ── card ───────────────────────────────────────────────────────────
function Card({ item, index }) {
  const inner = <CardInner item={item} index={index} />;
  const cardClass = 'group relative flex flex-col justify-between studio-card';
  const cardStyle = {
    padding: '14px 16px 16px',
    minHeight: 116,
    background: 'var(--chrome-bg)',
    color: 'var(--chrome-fg)',
    textDecoration: 'none',
    cursor: 'pointer',
    border: '1px solid var(--chrome-line)',
    borderRadius: 6,
  };

  if (item.kind === 'external') {
    return (
      <a href={item.href} target="_blank" rel="noreferrer" className={cardClass} style={cardStyle}>
        {inner}
      </a>
    );
  }
  return (
    <Link to={item.path} className={cardClass} style={cardStyle}>
      {inner}
    </Link>
  );
}

function CardInner({ item, index }) {
  const idx = String(index + 1).padStart(2, '0');
  return (
    <>
      {/* Top row: logo mark or index + count/arrow */}
      <div className="flex items-start justify-between" style={{ marginBottom: 18 }}>
        {item.logoMark ? (
          <span
            style={{
              width: 28,
              height: 28,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 6,
              background: 'var(--chrome-surface)',
              border: '1px solid var(--chrome-line-soft)',
              padding: 4,
              flexShrink: 0,
            }}
          >
            <img
              src={item.logoMark}
              alt=""
              aria-hidden="true"
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
          </span>
        ) : (
          <span
            className="eyebrow"
            style={{
              color: 'var(--chrome-faint)',
              fontVariantNumeric: 'tabular-nums',
              letterSpacing: '0.18em',
            }}
          >
            {idx}
          </span>
        )}
        <TopRight item={item} />
      </div>

      {/* Bottom: kind eyebrow + label + hint */}
      <div>
        <div
          className="eyebrow"
          style={{
            color: 'var(--chrome-muted)',
            marginBottom: 6,
          }}
        >
          {item.kind === 'folder' ? 'folder' : item.kind === 'external' ? 'external' : item.type}
        </div>
        <div
          style={{
            fontSize: 14,
            lineHeight: 1.2,
            fontWeight: 500,
            color: 'var(--chrome-strong)',
            letterSpacing: '-0.01em',
          }}
        >
          {item.label.toLowerCase()}
        </div>
        {(item.hint || item.slug) && (
          <div
            style={{
              marginTop: 4,
              fontSize: 10,
              lineHeight: 1.4,
              color: 'var(--chrome-faint)',
              letterSpacing: '0.01em',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {item.hint || item.slug}
          </div>
        )}
      </div>
    </>
  );
}

function TopRight({ item }) {
  if (item.kind === 'folder' && item.count != null) {
    return (
      <span
        className="eyebrow"
        style={{
          color: 'var(--chrome-strong)',
          fontVariantNumeric: 'tabular-nums',
          letterSpacing: '0.16em',
        }}
      >
        {String(item.count).padStart(2, '0')}
      </span>
    );
  }
  if (item.kind === 'external') {
    return (
      <svg
        className="chrome-external-arrow"
        width="11"
        height="11"
        viewBox="0 0 12 12"
        fill="none"
        aria-hidden="true"
        style={{ color: 'var(--chrome-muted)' }}
      >
        <path d="M4 8 L8 4 M8 4 H5 M8 4 V7" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  // leaf — small dot indicating type
  const color = item.type === 'animation' ? 'var(--chrome-accent)' : 'var(--chrome-strong)';
  return (
    <span
      className="chrome-card-dot"
      style={{
        width: 5,
        height: 5,
        borderRadius: '50%',
        background: color,
        marginTop: 4,
      }}
    />
  );
}

function Empty({ label }) {
  return (
    <div style={{ padding: '32px 0' }}>
      <span
        style={{
          fontSize: 11,
          color: 'var(--chrome-muted)',
          letterSpacing: '-0.005em',
        }}
      >
        {label}
      </span>
    </div>
  );
}
