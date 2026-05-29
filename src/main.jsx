// Studio entry — single SPA. URL shape:
//
//   /                                    file-manager root  (Shared + each product)
//   /shared                              file-manager (Animations + Components folders)
//   /shared/animations                   list of shared animations
//   /shared/animations/:slug             play
//   /shared/components                   list of shared components
//   /shared/components/:slug             preview
//   /p/:product                          file-manager (Animations + Components folders)
//   /p/:product/animations               list of product animations
//   /p/:product/animations/:slug         play
//   /p/:product/components               list of product components
//   /p/:product/components/:slug         preview
//
// Legacy URLs from before the multi-product restructure are redirected:
//   /animations/:slug → /p/yourgpt/animations/:slug
//   /components/:slug → /shared/components/:slug
import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate, useParams } from 'react-router-dom';
import { Studio } from './Studio.jsx';
import { BrowseView } from './routes/BrowseView.jsx';
import { AnimationView } from './routes/AnimationView.jsx';
import { ComponentView } from './routes/ComponentView.jsx';
import { ThumbnailView } from './routes/ThumbnailView.jsx';

function LegacyAnimation() {
  const { slug } = useParams();
  return <Navigate to={`/p/yourgpt/animations/${slug}`} replace />;
}
function LegacyComponent() {
  const { slug } = useParams();
  return <Navigate to={`/shared/components/${slug}`} replace />;
}

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<Studio />}>
        {/* file-manager browse views */}
        <Route index element={<BrowseView />} />
        <Route path="shared" element={<BrowseView />} />
        <Route path="shared/animations" element={<BrowseView />} />
        <Route path="shared/components" element={<BrowseView />} />
        <Route path="p/:product" element={<BrowseView />} />
        <Route path="p/:product/animations" element={<BrowseView />} />
        <Route path="p/:product/components" element={<BrowseView />} />

        {/* leaves */}
        <Route path="shared/animations/:slug" element={<AnimationView scope="shared" />} />
        <Route path="shared/animations/:slug/thumbnail/:thumbId" element={<ThumbnailView />} />
        <Route path="shared/components/:slug" element={<ComponentView scope="shared" />} />
        <Route path="p/:product/animations/:slug" element={<AnimationView scope="product" />} />
        <Route path="p/:product/animations/:slug/thumbnail/:thumbId" element={<ThumbnailView />} />
        <Route path="p/:product/components/:slug" element={<ComponentView scope="product" />} />

        {/* legacy redirects — keep claude-studio's existing project.json videoUrls alive */}
        <Route path="animations" element={<Navigate to="/p/yourgpt/animations" replace />} />
        <Route path="animations/:slug" element={<LegacyAnimation />} />
        <Route path="components" element={<Navigate to="/shared/components" replace />} />
        <Route path="components/:slug" element={<LegacyComponent />} />
      </Route>
    </Routes>
  </BrowserRouter>
);
