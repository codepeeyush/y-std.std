// Registry — auto-discovers content under /src/shared and /src/products.
// Loaders are dynamic imports so the SPA's first paint stays light.
//
//   shared/components/<slug>/index.{jsx,js}
//   shared/animations/<slug>/index.jsx
//   products/<product>/animations/<slug>/Animation.jsx
//   products/<product>/components/<slug>/index.{jsx,js}
//   products/<product>/brand.js                            (eager)
//
// Underscore-prefixed slugs are treated as helpers and excluded from the lists.

const sharedAnimationsRaw = import.meta.glob('/src/shared/animations/*/index.jsx');
// Note: shared/components/ is library code (chat-bubbles, cursor, message-morph,
// xstudio, etc.) — imported BY animations, not previewable on its own. Most
// have no default export, so listing them in the registry would 404 on click.
// If you want a previewable showcase of a primitive, drop a folder under
// /src/shared/animations/<slug>/ with an index.jsx that wraps the primitive
// in a Stage (see existing intro-1, message-morph entries for the pattern).

const productAnimationsRaw = import.meta.glob('/src/products/*/animations/*/Animation.jsx');
const productComponentsRaw = import.meta.glob('/src/products/*/components/*/index.{jsx,js}');
const productBrands = import.meta.glob('/src/products/*/brand.{js,jsx}', { eager: true });

function slugToTitle(slug) {
  return slug
    .split('-')
    .map((s) => s[0].toUpperCase() + s.slice(1))
    .join(' ');
}

const dropHelpers = (entries) =>
  entries.filter(([key]) => !key.match(/\/_[^/]+\//));

// ── Shared ──────────────────────────────────────────────────────────────
export const sharedAnimations = dropHelpers(Object.entries(sharedAnimationsRaw))
  .map(([key, loader]) => {
    const slug = key.replace(/^\/src\/shared\/animations\/|\/index\.jsx$/g, '');
    return {
      slug,
      title: slugToTitle(slug),
      loader,
      kind: 'animation',
      scope: 'shared',
      path: `/shared/animations/${slug}`,
    };
  })
  .sort((a, b) => a.slug.localeCompare(b.slug));

// Kept as an empty array so existing consumers (sidebar, BrowseView, main.jsx)
// don't break. See note above re: why shared/components/ isn't auto-listed.
export const sharedComponents = [];

// ── Products ────────────────────────────────────────────────────────────
function buildProductMap(rawMap, kind, fileSegment) {
  const out = {};
  for (const [key, loader] of Object.entries(rawMap)) {
    const m = key.match(
      new RegExp(`^\\/src\\/products\\/([^/]+)\\/${kind}s\\/([^/]+)\\/${fileSegment}$`)
    );
    if (!m) continue;
    const [, product, slug] = m;
    if (slug.startsWith('_')) continue;
    (out[product] ??= []).push({
      slug,
      title: slugToTitle(slug),
      loader,
      kind,
      scope: 'product',
      product,
      path: `/p/${product}/${kind}s/${slug}`,
    });
  }
  for (const list of Object.values(out)) list.sort((a, b) => a.slug.localeCompare(b.slug));
  return out;
}

const productAnimationsByProduct = buildProductMap(productAnimationsRaw, 'animation', 'Animation\\.jsx');
const productComponentsByProduct = buildProductMap(productComponentsRaw, 'component', 'index\\.(?:jsx|js)');

// products: { yourgpt: { slug, brand, animations: [...], components: [...] }, ... }
export const products = {};
for (const [key, mod] of Object.entries(productBrands)) {
  const m = key.match(/^\/src\/products\/([^/]+)\/brand\.(?:js|jsx)$/);
  if (!m) continue;
  const slug = m[1];
  products[slug] = {
    slug,
    title: mod.brand?.name || slugToTitle(slug),
    brand: mod.brand || {},
    animations: productAnimationsByProduct[slug] || [],
    components: productComponentsByProduct[slug] || [],
  };
}
// Cover the case of a product folder without a brand.js yet.
for (const slug of new Set([
  ...Object.keys(productAnimationsByProduct),
  ...Object.keys(productComponentsByProduct),
])) {
  if (!products[slug]) {
    products[slug] = {
      slug,
      title: slugToTitle(slug),
      brand: {},
      animations: productAnimationsByProduct[slug] || [],
      components: productComponentsByProduct[slug] || [],
    };
  }
}

export const productList = Object.values(products).sort((a, b) =>
  a.slug.localeCompare(b.slug)
);

// Flat list across all products — useful for global search / link script.
export const allAnimations = [
  ...sharedAnimations,
  ...productList.flatMap((p) => p.animations),
];
export const allComponents = [
  ...sharedComponents,
  ...productList.flatMap((p) => p.components),
];

// ── Lookups (used by route components) ──────────────────────────────────
export function findAnimation({ scope, product, slug }) {
  if (scope === 'shared') return sharedAnimations.find((a) => a.slug === slug);
  if (scope === 'product') return products[product]?.animations.find((a) => a.slug === slug);
  return null;
}

export function findComponent({ scope, product, slug }) {
  if (scope === 'shared') return sharedComponents.find((c) => c.slug === slug);
  if (scope === 'product') return products[product]?.components.find((c) => c.slug === slug);
  return null;
}
