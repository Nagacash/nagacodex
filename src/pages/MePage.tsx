import { cloneElement, Fragment, lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import CustomCursor from '../components/CustomCursor';
import ClickBurst from '../components/ClickBurst';
import FixedNavbar from '../components/FixedNavbar';
import LegalFooter from '../components/LegalFooter';
import SectionNavSidebar from '../components/SectionNavSidebar';
import Ticker from '../components/me/Ticker';
import CharacterStage from '../components/me/CharacterStage';
import sound from '../lib/sound';
import { setActiveSectionIndex, useActiveSectionIndex } from '../lib/activeSection';
import {
  getSectionIndexFromScroll,
  resolveKnownHash,
  scrollToHashOrSection,
  scrollToSection,
} from '../lib/scrollNav';
import { homeSections } from './homeSections';

const CookieBanner = lazy(() => import('../components/CookieBanner'));
const SkillsManualModal = lazy(() => import('../components/SkillsManualModal'));

/** Character screens, keyed by the section they come before. */
const stages: Record<number, { shot: 0 | 1 | 2; label: string }> = {
  0: { shot: 0, label: 'Maurice Holda' },
  4: { shot: 1, label: 'Who · Work · Philosophy' },
  9: { shot: 2, label: 'Woodland360 · Studio · Radio · Contact' },
};

/** Name of each home section, in page order, for the ticker before it. */
const chapters = [
  'Home', 'The offer', 'Case studies', 'TrueQuill', 'Who', 'Work', 'Philosophy',
  'Showcase', 'Ecosystem', 'Podcast', 'Studio', 'Radio', 'Contact',
];

const moreLink =
  'min-h-11 inline-flex items-center px-4 font-mono text-[10px] uppercase tracking-widest text-neutral-300 hover:text-cyber border border-white/15 rounded-lg';

export default function MePage() {
  const activeIndex = useActiveSectionIndex();
  const [isManualOpen, setIsManualOpen] = useState(false);

  useEffect(() => {
    sound.armMobileAutoplay();
    window.scrollTo(0, 0);
    document.title = 'Naga Codex | Maurice Holda — AI, Film & Web Dev';

    let current = 0;
    const syncActive = () => {
      const index = getSectionIndexFromScroll(window.scrollY, homeSections.length);
      if (index !== current) sound.playWhoosh();
      current = index;
      setActiveSectionIndex(index);
    };
    const goToHash = () => {
      const target = resolveKnownHash(window.location.hash);
      if (target) scrollToHashOrSection(target.id, target.index, 'smooth');
    };
    // Sections above a hash target load lazily and shift it, so wait for layout.
    const timer = window.setTimeout(goToHash, 600);

    syncActive();
    window.addEventListener('scroll', syncActive, { passive: true });
    window.addEventListener('hashchange', goToHash);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', syncActive);
      window.removeEventListener('hashchange', goToHash);
      setActiveSectionIndex(0);
    };
  }, []);

  const handleDotClick = useCallback((index: number) => {
    sound.playClick();
    scrollToSection(index);
  }, []);

  return (
    <div className="relative min-h-dvh selection:bg-cyber/20 selection:text-cyber bg-bg-dark">
      <LegalFooter />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-fixed focus:bg-black focus:text-cyber focus:p-4 focus:border focus:border-cyber focus:font-mono focus:text-[10px] uppercase tracking-wider rounded-md"
      >
        Skip to main content
      </a>
      <CustomCursor />
      <ClickBurst />
      <FixedNavbar />

      {/* No overflow-hidden on these wrappers: it would stop the character screens sticking. */}
      <main id="main-content" className="me-airy relative flex w-full flex-col gap-28 overflow-x-clip md:gap-40">
        {homeSections.map((section, index) => (
          <Fragment key={section.key}>
            {stages[index] && <CharacterStage {...stages[index]} />}
            {index > 0 && <Ticker label={chapters[index]} />}
            {/* No ScrollReveal: a section taller than the screen never reaches its threshold and stays hidden. */}
            <div
              id={`section-anchor-${index}`}
              data-section-index={index}
              className="relative w-full"
            >
              {cloneElement(section, { isActive: true, stacked: true })}
            </div>
          </Fragment>
        ))}

        <nav aria-label="More pages" className="flex flex-wrap justify-center gap-3 px-4 pt-8 pb-28">
          <Link to="/skills" className={moreLink}>Skills</Link>
          <Link to="/certificates" className={moreLink}>Certificates</Link>
          <Link to="/feed" className={moreLink}>Feed</Link>
          <a href="/blog" className={moreLink}>Blog</a>
        </nav>
      </main>

      <SectionNavSidebar
        activeIndex={activeIndex}
        sectionCount={homeSections.length}
        onDotClick={handleDotClick}
        onManualOpen={() => {
          sound.playClick();
          setIsManualOpen(true);
        }}
      />
      {isManualOpen && (
        <Suspense fallback={null}>
          <SkillsManualModal isOpen onClose={() => setIsManualOpen(false)} />
        </Suspense>
      )}
      <Suspense fallback={null}>
        <CookieBanner />
      </Suspense>
    </div>
  );
}
