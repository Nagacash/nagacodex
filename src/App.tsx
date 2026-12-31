import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom';

const SkillsPage = lazy(() => import('./pages/SkillsPage'));
const CertificatesPage = lazy(() => import('./pages/CertificatesPage'));
const SocialLoginPage = lazy(() => import('./pages/SocialLoginPage'));
const SocialPostPage = lazy(() => import('./pages/SocialPostPage'));
const FeedPage = lazy(() => import('./pages/FeedPage'));
const MePage = lazy(() => import('./pages/MePage'));

function PageFallback({ label }: { label: string }) {
  return (
    <div className="min-h-dvh w-full bg-bg-dark flex items-center justify-center">
      <span className="font-mono text-[10px] text-[#8B9BB4] uppercase tracking-widest animate-pulse">
        Loading {label}…
      </span>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <Suspense fallback={<PageFallback label="page" />}>
              <MePage />
            </Suspense>
          }
        />
        <Route
          path="/skills"
          element={
            <Suspense fallback={<PageFallback label="skills" />}>
              <SkillsPage />
            </Suspense>
          }
        />
        <Route
          path="/certificates"
          element={
            <Suspense fallback={<PageFallback label="certificates" />}>
              <CertificatesPage />
            </Suspense>
          }
        />
        <Route
          path="/feed"
          element={
            <Suspense fallback={<PageFallback label="feed" />}>
              <FeedPage />
            </Suspense>
          }
        />
        {/* The 3D page was first published at /me; keep those links working. */}
        <Route path="/me" element={<Navigate to={{ pathname: '/', hash: window.location.hash }} replace />} />
        <Route
          path="/social/login"
          element={
            <Suspense fallback={<PageFallback label="social login" />}>
              <SocialLoginPage />
            </Suspense>
          }
        />
        <Route
          path="/social/post"
          element={
            <Suspense fallback={<PageFallback label="social post" />}>
              <SocialPostPage />
            </Suspense>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
