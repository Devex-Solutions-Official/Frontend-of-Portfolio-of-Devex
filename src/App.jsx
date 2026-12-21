import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Layout } from './components/layout';
import { Container } from './components/ui';
import { PageTransitionContext, smoothScrollToElement } from './hooks/useDocumentTitle';
import { HomePage } from './pages/HomePage';
import { ContentProvider } from './context/ContentContext';
import { PortfolioMetrics } from './components/metrics/PortfolioMetrics';

const ProjectDetailPage = lazy(() =>
  import('./pages/ProjectDetailPage').then((mod) => ({ default: mod.ProjectDetailPage }))
);
const PrivacyPage = lazy(() =>
  import('./pages/PrivacyPage').then((mod) => ({ default: mod.PrivacyPage }))
);
const AdminReviewsPage = lazy(() =>
  import('./pages/AdminReviewsPage').then((mod) => ({ default: mod.AdminReviewsPage }))
);
const AdminInboxPage = lazy(() =>
  import('./pages/AdminInboxPage').then((mod) => ({ default: mod.AdminInboxPage }))
);
const AdminContentPage = lazy(() =>
  import('./pages/AdminContentPage').then((mod) => ({ default: mod.AdminContentPage }))
);
const AdminPreviewPage = lazy(() =>
  import('./pages/AdminPreviewPage').then((mod) => ({ default: mod.AdminPreviewPage }))
);
const AdminInsightsPage = lazy(() =>
  import('./pages/AdminInsightsPage').then((mod) => ({ default: mod.AdminInsightsPage }))
);
const AdminShell = lazy(() => import('./pages/AdminShell').then((mod) => ({ default: mod.AdminShell })));
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((mod) => ({ default: mod.NotFoundPage }))
);

function RouteLoadingFallback() {
  return (
    <Container className="py-section-sm md:py-section-lg">
      <p className="text-sm text-ink-muted">Loading page...</p>
    </Container>
  );
}

/**
 * Handles route scroll resets and smooth hash-anchor scrolling across routes.
 */
function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const targetId = hash.slice(1);
      const timer = window.setTimeout(() => {
        smoothScrollToElement(targetId);
      }, 40);

      return () => window.clearTimeout(timer);
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    return undefined;
  }, [pathname, hash]);

  return null;
}

function AppShell() {
  const navigate = useNavigate();
  const location = useLocation();
  const adminRoute = location.pathname.startsWith('/fazi-admin');
  const [isLeaving, setIsLeaving] = useState(false);
  const timerRef = useRef(null);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    []
  );

  const navigateWithTransition = useCallback(
    (to) => {
      if (typeof window === 'undefined') {
        navigate(to);
        return;
      }
      const reducedMotion =
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reducedMotion || location.pathname === to) {
        navigate(to);
        return;
      }

      if (timerRef.current) window.clearTimeout(timerRef.current);
      setIsLeaving(true);
      timerRef.current = window.setTimeout(() => {
        navigate(to);
        setIsLeaving(false);
      }, 250);
    },
    [location.pathname, navigate]
  );

  return (
    <PageTransitionContext.Provider value={navigateWithTransition}>
      <ScrollManager />
      {adminRoute ? (
        <Suspense fallback={<RouteLoadingFallback />}>
          <Routes>
            <Route path="/fazi-admin" element={<AdminShell />}>
              <Route index element={<Navigate to="content/hero" replace />} />
              <Route path="content/:section" element={<AdminContentPage />} />
              <Route path="preview" element={<AdminPreviewPage />} />
              <Route path="reviews" element={<AdminReviewsPage />} />
              <Route path="inbox" element={<AdminInboxPage />} />
              <Route path="metrics" element={<AdminInsightsPage />} />
            </Route>
          </Routes>
        </Suspense>
      ) : <Layout><div
          key={location.pathname}
          className={`transition-opacity duration-[250ms] ease-out motion-reduce:transition-none ${
            isLeaving ? 'opacity-0' : 'page-route-enter opacity-100'
          }`}
        >
          <Suspense fallback={<RouteLoadingFallback />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/work/:slug" element={<ProjectDetailPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </div></Layout>}
    </PageTransitionContext.Provider>
  );
}

export function App() {
  return (
    <ContentProvider><BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <PortfolioMetrics /><AppShell />
    </BrowserRouter></ContentProvider>
  );
}

export default App;
