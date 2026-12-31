import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';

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
        <Route path="/" element={<HomePage />} />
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
        <Route
          path="/me"
          element={
            <Suspense fallback={<PageFallback label="page" />}>
              <MePage />
            </Suspense>
          }
        />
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
