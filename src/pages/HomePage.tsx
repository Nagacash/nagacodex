import { useState, lazy, Suspense, useEffect } from 'react';
import Preloader from '../components/Preloader';
import CustomCursor from '../components/CustomCursor';
import ClickBurst from '../components/ClickBurst';
import ScrollTransitionManager from '../components/ScrollTransitionManager';
import FixedNavbar from '../components/FixedNavbar';
import LegalFooter from '../components/LegalFooter';
import sound from '../lib/sound';
import { homeSections } from './homeSections';
import { resolveKnownHash, scrollToHashOrSection } from '../lib/scrollNav';

const CookieBanner = lazy(() => import('../components/CookieBanner'));

function navigateHash() {
  const target = resolveKnownHash(window.location.hash);
  if (!target) return;
  // Defer until section anchors exist after preloader / layout
  requestAnimationFrame(() => {
    scrollToHashOrSection(target.id, target.index, 'smooth');
  });
}

export default function HomePage() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    sound.armMobileAutoplay();
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
    document.title = 'Naga Codex | Maurice Holda — AI, Film & Web Dev';
  }, []);

  useEffect(() => {
    if (loading) return;

    const onHashChange = () => navigateHash();
    window.addEventListener('hashchange', onHashChange);

    if (window.location.hash) {
      // Preloader just finished; allow layout to settle
      const t = window.setTimeout(navigateHash, 80);
      return () => {
        window.clearTimeout(t);
        window.removeEventListener('hashchange', onHashChange);
      };
    }

    return () => window.removeEventListener('hashchange', onHashChange);
  }, [loading]);

  const handlePreloaderComplete = () => {
    window.scrollTo(0, 0);
    setLoading(false);
  };

  return (
    <div className="relative min-h-dvh selection:bg-cyber/20 selection:text-cyber bg-bg-dark">
      <LegalFooter />
      <Preloader onComplete={handlePreloaderComplete} />

      {!loading && (
        <>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-fixed focus:bg-black focus:text-cyber focus:p-4 focus:border focus:border-cyber focus:font-mono focus:text-[10px] uppercase tracking-wider rounded-md"
          >
            Skip to main content
          </a>

          <CustomCursor />
          <ClickBurst />

          <div className="fixed inset-0 pointer-events-none z-20 bg-[radial-gradient(ellipse_at_50%_-10%,rgba(0,255,136,0.05),transparent_60%)]" />

          <FixedNavbar />

          <div id="main-content" className="page-enter relative flex flex-col w-full">
            <main className="relative flex flex-col w-full">
              <ScrollTransitionManager>
                {homeSections}
              </ScrollTransitionManager>
            </main>

            <Suspense fallback={null}>
              <CookieBanner />
            </Suspense>
          </div>
        </>
      )}
    </div>
  );
}
