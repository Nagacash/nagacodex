import React, { useState, useEffect, useRef, useCallback, lazy, Suspense } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { ChevronDown, Sparkles, AlertCircle } from 'lucide-react';
import sound from '../lib/sound';
import { sectionTimelineLabels, getSectionAccentColor } from '../lib/sections';
import {
  getActiveIndexFromTimeline,
  getSectionIndexFromScroll,
  isProgrammaticNavigation,
  isTouchLikeDevice,
  registerPinnedNavigation,
  resetScrollToHero,
  scrollToSection,
  unregisterPinnedNavigation,
} from '../lib/scrollNav';
import { setActiveSectionIndex } from '../lib/activeSection';
import SectionNavSidebar from './SectionNavSidebar';
import ScrollReveal from './ScrollReveal';
import { TransitionSectionProps } from './TransitionSection';

const SkillsManualModal = lazy(() => import('./SkillsManualModal'));

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
ScrollTrigger.config({ limitCallbacks: true });

interface ScrollTransitionManagerProps {
  children: React.ReactNode;
}

export default function ScrollTransitionManager({ children }: ScrollTransitionManagerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pinRef = useRef<HTMLDivElement | null>(null);
  const pinWrapperRef = useRef<HTMLDivElement | null>(null);
  const scrollIndicatorRef = useRef<HTMLDivElement | null>(null);
  
  const [activeIndex, setActiveIndex] = useState(0);
  const [showIndicator, setShowIndicator] = useState(false);
  const [useNativeScroll, setUseNativeScroll] = useState(() =>
    typeof window !== 'undefined' ? isTouchLikeDevice() : false,
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isManualOpen, setIsManualOpen] = useState(false);
  const activeIndexRef = useRef(0);
  // Ref guard — prevents setShowIndicator firing on every scroll frame
  const showIndicatorRef = useRef(false);
  const gsapReadyRef = useRef(false);
  const atHeroScrollRef = useRef(true);
  const viewportInitializedRef = useRef(false);
  const [viewportHeight, setViewportHeight] = useState(
    () => (typeof window !== 'undefined' ? window.innerHeight : 800)
  );

  // Parse children into sections array to gain properties
  const sections = React.Children.toArray(children) as React.ReactElement[];
  const numSections = sections.length;

  // Scroll distance mapped 1:1 to the GSAP timeline (pin starts at scroll 0)
  const scrollDistance = 8800;
  const maxWindowScroll = scrollDistance;

  const getIndexFromScroll = (scrollY: number) =>
    getSectionIndexFromScroll(scrollY, numSections);

  const setActiveIndexIfChanged = (idx: number) => {
    if (activeIndexRef.current === idx) return;
    activeIndexRef.current = idx;
    setActiveSectionIndex(idx);
    setActiveIndex(idx);
  };

  const setAtHeroScrollIfChanged = (next: boolean) => {
    atHeroScrollRef.current = next;
  };

  // 1. Check for reduced motion, touch/native scroll, and viewport changes
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    const listener = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', listener);

    const handleViewportChange = () => {
      setViewportHeight(window.innerHeight);
      setUseNativeScroll(isTouchLikeDevice());
    };
    handleViewportChange();
    window.addEventListener('resize', handleViewportChange);

    return () => {
      mediaQuery.removeEventListener('change', listener);
      window.removeEventListener('resize', handleViewportChange);
    };
  }, []);

  // 2. Scroll activity timer to show/hide indicators (Stop scroll hint)
  useEffect(() => {
    let timer: NodeJS.Timeout;

    const handleScrollActivity = () => {
      // Only call setState when transitioning visible→hidden — not every frame
      if (showIndicatorRef.current) {
        showIndicatorRef.current = false;
        setShowIndicator(false);
      }
      clearTimeout(timer);

      // Reveal after 300ms idle
      timer = setTimeout(() => {
        showIndicatorRef.current = true;
        setShowIndicator(true);
      }, 300);
    };

    window.addEventListener('scroll', handleScrollActivity, { passive: true });
    // Initialize
    timer = setTimeout(() => {
      showIndicatorRef.current = true;
      setShowIndicator(true);
    }, 300);

    return () => {
      window.removeEventListener('scroll', handleScrollActivity);
      clearTimeout(timer);
    };
  }, []);

  // Always open on hero after intro — block browser scroll restoration
  useEffect(() => {
    resetScrollToHero();
    activeIndexRef.current = 0;
    setActiveSectionIndex(0);
    setActiveIndex(0);
  }, []);

  // Sync active section for native stacked scroll only (pinned mode uses GSAP onUpdate)
  useEffect(() => {
    if (!useNativeScroll && !prefersReducedMotion) return;

    const syncActive = () => {
      setActiveIndexIfChanged(getIndexFromScroll(window.scrollY));
    };
    syncActive();
    window.addEventListener('scroll', syncActive, { passive: true });
    return () => window.removeEventListener('scroll', syncActive);
  }, [numSections, useNativeScroll, prefersReducedMotion]);

  // IntersectionObserver for native stacked scroll
  useEffect(() => {
    if (!useNativeScroll && !prefersReducedMotion) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length === 0) return;
        const idx = Number(visible[0].target.getAttribute('data-section-index'));
        if (!Number.isNaN(idx)) setActiveIndexIfChanged(idx);
      },
      { rootMargin: '-35% 0px -35% 0px', threshold: [0, 0.25, 0.5, 0.75] },
    );

    sections.forEach((_, idx) => {
      const anchor = document.getElementById(`section-anchor-${idx}`);
      if (anchor) observer.observe(anchor);
    });

    return () => observer.disconnect();
  }, [useNativeScroll, prefersReducedMotion, numSections]);

  // 4. Register the master GSAP scroll timeline (desktop pinned mode only)
  useEffect(() => {
    if (prefersReducedMotion || useNativeScroll) return;

    let ctx: gsap.Context | undefined;
    let cancelled = false;
    let wasAtHero = true;
    let pendingActiveIndex: number | null = null;
    let activeIndexRaf = 0;
    const scheduleActiveIndex = (idx: number) => {
      setActiveSectionIndex(idx);
      pendingActiveIndex = idx;
      if (activeIndexRaf) return;
      activeIndexRaf = requestAnimationFrame(() => {
        activeIndexRaf = 0;
        if (pendingActiveIndex === null) return;
        const next = pendingActiveIndex;
        pendingActiveIndex = null;
        if (activeIndexRef.current === next) return;
        activeIndexRef.current = next;
        setActiveIndex(next);
      });
    };

    const restoreHeroFrame = () => {
      gsap.set('#transition-section-0', {
        opacity: 1,
        scale: 1,
        y: 0,
        x: 0,
        visibility: 'visible',
      });
      gsap.set('#transition-section-0 .content-wrapper', {
        opacity: 1,
        visibility: 'visible',
      });
      gsap.set('#transition-section-1', { y: '100vh', x: 0, opacity: 1 });
    };

    const frameId = requestAnimationFrame(() => {
      if (cancelled || !pinRef.current || !containerRef.current) return;

      ctx = gsap.context(() => {
    const masterTimeline = gsap.timeline({
      scrollTrigger: {
        id: 'master-pin',
        trigger: containerRef.current,
        pin: pinRef.current,
        pinReparent: false,
        pinType: 'transform',
        start: 'top top',
        end: `+=${scrollDistance}`,
        scrub: true,
        anticipatePin: 1,
        fastScrollEnd: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          if (isProgrammaticNavigation()) return;

          const atHero = self.scroll() <= self.start + 80;
          if (atHero !== wasAtHero) {
            wasAtHero = atHero;
            setAtHeroScrollIfChanged(atHero);
            if (atHero) restoreHeroFrame();
          }
          scheduleActiveIndex(atHero ? 0 : getActiveIndexFromTimeline(masterTimeline, numSections));
        },
        onRefreshInit: (self) => {
          if (self.scroll() <= 80) {
            self.scroll(self.start);
          }
        },
      }
    });

    Object.entries(sectionTimelineLabels).forEach(([idx, time]) => {
      masterTimeline.addLabel(`section-${idx}`, time);
    });

    // Pin off-screen start positions only — visibility handled by React isActive
    gsap.set('#transition-section-0', { opacity: 1, scale: 1, y: 0, x: 0 });
    gsap.set('#transition-section-1', { y: '100vh', x: 0, opacity: 1 }); // offer
    gsap.set('#transition-section-2', { scale: 0.92, opacity: 0, y: 0, x: 0 }); // cases
    gsap.set('#transition-section-3', { scale: 0.92, opacity: 0, y: 0, x: 0 }); // truequill
    gsap.set('#transition-section-4', { x: '100vw', scale: 1, opacity: 1, y: 0 }); // who
    gsap.set('#transition-section-5', { scale: 0.88, opacity: 0, x: 0, y: 0 }); // work
    gsap.set('#transition-section-6', { scale: 0.88, opacity: 0, x: 0, y: 0 }); // philosophy
    gsap.set('#transition-section-7', { scale: 0.92, opacity: 0, y: 0, x: 0 }); // showcase
    gsap.set('#transition-section-8', { x: '100vw', opacity: 0 }); // ecosystem
    gsap.set('#transition-section-9', { x: '100vw', opacity: 0 }); // woodland
    gsap.set('#transition-section-10', { scale: 0.92, opacity: 0, y: 0, x: 0 }); // studio
    gsap.set('#transition-section-11', { scale: 0.92, opacity: 0, y: 0, x: 0 }); // radio
    gsap.set('#transition-section-12', { scale: 0.92, opacity: 0, y: 0 }); // contact

    // --- PHASE 1: HERO (0) -> OFFER (1) [0 -> 800] ---
    masterTimeline.to({}, { duration: 800 }, 0);

    masterTimeline.fromTo(
      '#transition-section-0',
      { scale: 1, y: 0 },
      { scale: 0.98, y: -20, ease: 'power1.out', duration: 800, immediateRender: false },
      0,
    );
    masterTimeline.fromTo('#transition-section-0 .video-wrap',
      { opacity: 1 },
      { opacity: 0.3, ease: 'power1.out', duration: 800 },
      0
    );
    masterTimeline.fromTo('#transition-section-1',
      { y: '100vh' },
      { y: '0vh', ease: 'power2.inOut', duration: 700 },
      100
    );
    masterTimeline.fromTo('#overlay-gradient-0',
      { x: '-100vw' },
      { x: '100vw', ease: 'none' },
      200
    );
    masterTimeline.fromTo('#scanline-0',
      { y: '-10vh', opacity: 0 },
      { y: '110vh', opacity: 1, ease: 'power1.inOut' },
      250
    );
    masterTimeline.fromTo('#flash-0',
      { opacity: 0 },
      { opacity: 0.85, yoyo: true, repeat: 1, ease: 'power1.in' },
      350
    );
    masterTimeline.to('#vignette-pulse',
      { opacity: 0.8, yoyo: true, repeat: 1, duration: 250 },
      250
    );

    // --- PHASE 2: OFFER (1) -> CASES (2) [800 -> 1400] ---
    masterTimeline.to({}, { duration: 600 }, 800);
    masterTimeline.to('#transition-section-1', {
      y: '-40vh',
      opacity: 0,
      ease: 'power2.inOut',
      duration: 600,
    }, 800);
    masterTimeline.fromTo('#transition-section-2',
      { scale: 0.92, opacity: 0 },
      { scale: 1.0, opacity: 1.0, ease: 'power2.out', duration: 600 },
      820
    );
    masterTimeline.fromTo('#overlay-gradient-1',
      { x: '-100vw' },
      { x: '100vw', ease: 'none' },
      950
    );
    masterTimeline.fromTo('#scanline-1',
      { y: '-10vh', opacity: 0 },
      { y: '110vh', opacity: 1, ease: 'power1.inOut' },
      1000
    );
    masterTimeline.to('#vignette-pulse',
      { opacity: 0.8, yoyo: true, repeat: 1, duration: 200 },
      1000
    );

    // --- PHASE 3: CASES (2) -> TRUEQUILL (3) [1400 -> 2100] ---
    masterTimeline.to({}, { duration: 700 }, 1400);
    masterTimeline.fromTo('#transition-section-2',
      { scale: 1, opacity: 1 },
      { scale: 0.88, opacity: 0, ease: 'power2.inOut', duration: 700, force3D: true },
      1400
    );
    masterTimeline.fromTo('#transition-section-3',
      { scale: 0.92, opacity: 0 },
      { scale: 1.0, opacity: 1.0, ease: 'power2.out', duration: 650, force3D: true },
      1420
    );
    masterTimeline.fromTo('#overlay-gradient-2',
      { x: '-100vw' },
      { x: '100vw', ease: 'none' },
      1650
    );
    masterTimeline.fromTo('#scanline-2',
      { y: '-10vh', opacity: 0 },
      { y: '110vh', opacity: 1, ease: 'power1.inOut' },
      1700
    );
    masterTimeline.fromTo('#flash-2',
      { opacity: 0 },
      { opacity: 0.9, yoyo: true, repeat: 1, ease: 'power1.in' },
      1700
    );

    // --- PHASE 4: TRUEQUILL (3) -> WHO (4) [2100 -> 2800] ---
    masterTimeline.to({}, { duration: 700 }, 2100);
    masterTimeline.fromTo('#transition-section-3',
      { scale: 1, opacity: 1 },
      { scale: 0.88, opacity: 0, ease: 'power2.inOut', duration: 700, force3D: true },
      2100
    );
    masterTimeline.fromTo('#transition-section-4',
      { x: '100vw' },
      { x: '0vw', ease: 'power2.inOut', duration: 650 },
      2120
    );
    masterTimeline.fromTo('#transition-section-4 .video-wrap',
      { opacity: 0.3 },
      { opacity: 1.0, ease: 'power1.out', duration: 500 },
      2200
    );
    masterTimeline.fromTo('#overlay-gradient-3',
      { x: '-100vw' },
      { x: '100vw', ease: 'none' },
      2350
    );
    masterTimeline.fromTo('#scanline-3',
      { y: '-10vh', opacity: 0 },
      { y: '110vh', opacity: 1, ease: 'power1.inOut' },
      2400
    );

    // --- PHASE 5: WHO (4) -> WORK (5) [2800 -> 3500] ---
    masterTimeline.to({}, { duration: 700 }, 2800);
    masterTimeline.to('#transition-section-4', {
      x: '-100vw',
      ease: 'power2.inOut',
      duration: 600,
    }, 2800);
    masterTimeline.fromTo('#transition-section-5',
      { scale: 0.88, opacity: 0 },
      { scale: 1.0, opacity: 1.0, ease: 'power2.inOut', duration: 650, force3D: true },
      2850
    );
    masterTimeline.fromTo('#overlay-gradient-4',
      { x: '-100vw' },
      { x: '100vw', ease: 'none' },
      3050
    );
    masterTimeline.fromTo('#scanline-4',
      { y: '-10vh', opacity: 0 },
      { y: '110vh', opacity: 1, ease: 'power1.inOut' },
      3100
    );

    // --- PHASE 6: WORK (5) -> PHILOSOPHY (6) [3500 -> 4200] ---
    masterTimeline.to({}, { duration: 700 }, 3500);
    masterTimeline.fromTo('#transition-section-5',
      { scale: 1, opacity: 1 },
      { scale: 0.88, opacity: 0, ease: 'power2.inOut', duration: 700, force3D: true },
      3500
    );
    masterTimeline.fromTo('#transition-section-6',
      { scale: 0.88, opacity: 0 },
      { scale: 1.0, opacity: 1.0, ease: 'power2.inOut', duration: 680, force3D: true },
      3520
    );
    masterTimeline.fromTo('#transition-section-6 .video-wrap',
      { opacity: 0.3 },
      { opacity: 1.0, ease: 'power1.out', duration: 500 },
      3600
    );
    masterTimeline.fromTo('#overlay-gradient-5',
      { x: '-100vw' },
      { x: '100vw', ease: 'none' },
      3750
    );
    masterTimeline.fromTo('#scanline-5',
      { y: '-10vh', opacity: 0 },
      { y: '110vh', opacity: 1, ease: 'power1.inOut' },
      3800
    );

    // --- PHASE 7: PHILOSOPHY (6) -> SHOWCASE (7) [4200 -> 4900] ---
    masterTimeline.to({}, { duration: 700 }, 4200);
    masterTimeline.to('#split-top-part', {
      y: '-55vh',
      opacity: 0,
      ease: 'power2.in',
    }, 4200);
    masterTimeline.to('#split-bottom-part', {
      y: '55vh',
      opacity: 0,
      ease: 'power2.in',
    }, 4200);
    masterTimeline.to('#transition-section-6 .video-wrap', {
      opacity: 0.1,
      ease: 'power1.out',
    }, 4200);
    masterTimeline.fromTo('#transition-section-7',
      { scale: 0.92, opacity: 0 },
      { scale: 1.0, opacity: 1.0, ease: 'power2.out', duration: 650 },
      4250
    );

    // --- PHASE 8: SHOWCASE (7) -> ECOSYSTEM (8) [4900 -> 5600] ---
    masterTimeline.to({}, { duration: 700 }, 4900);
    masterTimeline.to('#transition-section-7', {
      scale: 0.85,
      opacity: 0,
      y: -50,
      ease: 'power2.inOut',
    }, 4900);
    masterTimeline.fromTo('#transition-section-8',
      { x: '100vw', opacity: 0 },
      { x: '0vw', opacity: 1.0, ease: 'power2.inOut', duration: 650 },
      4950
    );

    // --- PHASE 9: ECOSYSTEM (8) -> WOODLAND (9) [5600 -> 6300] ---
    masterTimeline.to({}, { duration: 700 }, 5600);
    masterTimeline.to('#transition-section-8', {
      x: '-100vw',
      opacity: 0,
      ease: 'power2.inOut',
    }, 5600);
    masterTimeline.fromTo('#transition-section-9',
      { x: '100vw', opacity: 0 },
      { x: '0vw', opacity: 1.0, ease: 'power2.inOut', duration: 650 },
      5650
    );

    // --- PHASE 10: WOODLAND (9) -> STUDIO (10) [6300 -> 7000] ---
    masterTimeline.to({}, { duration: 700 }, 6300);
    masterTimeline.to('#transition-section-9', {
      x: '-100vw',
      opacity: 0,
      ease: 'power2.inOut',
    }, 6300);
    masterTimeline.fromTo('#transition-section-10',
      { scale: 0.92, opacity: 0 },
      { scale: 1.0, opacity: 1.0, ease: 'power2.out', duration: 650 },
      6350
    );

    // --- PHASE 11: STUDIO (10) -> RADIO (11) [7400 -> 8100] ---
    masterTimeline.to({}, { duration: 700 }, 7400);
    masterTimeline.to('#transition-section-10', {
      scale: 0.98,
      opacity: 0,
      ease: 'power2.inOut',
      duration: 700,
    }, 7400);
    masterTimeline.fromTo('#transition-section-11',
      { scale: 0.92, opacity: 0 },
      { scale: 1.0, opacity: 1.0, ease: 'power2.out', duration: 650 },
      7450
    );

    // --- PHASE 12: RADIO (11) -> CONTACT (12) [8100 -> 8800] ---
    masterTimeline.to({}, { duration: 700 }, 8100);
    masterTimeline.to('#transition-section-11', {
      scale: 0.98,
      opacity: 0,
      ease: 'power2.inOut',
      duration: 700,
    }, 8100);
    masterTimeline.fromTo('#transition-section-12',
      { scale: 0.92, opacity: 0 },
      { scale: 1.0, opacity: 1.0, ease: 'power2.out', duration: 650 },
      8150
    );

    ScrollTrigger.refresh();
    resetScrollToHero();
    restoreHeroFrame();
    gsapReadyRef.current = true;
    setAtHeroScrollIfChanged(true);
    activeIndexRef.current = 0;
    setActiveSectionIndex(0);
    setActiveIndex(0);

    const st = masterTimeline.scrollTrigger;
    if (st) registerPinnedNavigation(st, masterTimeline);
      }, pinRef);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frameId);
      if (activeIndexRaf) cancelAnimationFrame(activeIndexRaf);
      pinWrapperRef.current?.classList.remove("glitch-screen");
      gsapReadyRef.current = false;
      unregisterPinnedNavigation();
      ctx?.revert();
    };
  }, [prefersReducedMotion, useNativeScroll, numSections]);

  // Debounced refresh when layout height changes (ScrollTrigger also auto-refreshes on resize)
  useEffect(() => {
    if (prefersReducedMotion || useNativeScroll) return;
    if (!viewportInitializedRef.current) {
      viewportInitializedRef.current = true;
      return;
    }

    const timer = window.setTimeout(() => {
      const atHero = window.scrollY < 80;
      ScrollTrigger.refresh();
      if (atHero) {
        resetScrollToHero();
        gsap.set('#transition-section-0', { opacity: 1, scale: 1, y: 0, x: 0, visibility: 'visible' });
        gsap.set('#transition-section-1', { y: '100vh', x: 0, opacity: 1 });
        setAtHeroScrollIfChanged(true);
        gsapReadyRef.current = true;
        activeIndexRef.current = 0;
        setActiveSectionIndex(0);
        setActiveIndex(0);
      }
    }, 150);
    return () => window.clearTimeout(timer);
  }, [viewportHeight, prefersReducedMotion, useNativeScroll]);

  // Handle slide dot clicking -> smooth scroll to offsets
  const handleDotClick = useCallback((idx: number) => {
    sound.playClick();
    activeIndexRef.current = idx;
    setActiveSectionIndex(idx);
    setActiveIndex(idx);
    setAtHeroScrollIfChanged(idx === 0);
    scrollToSection(idx);
  }, []);

  const handleManualOpen = useCallback(() => {
    sound.playClick();
    setIsManualOpen(true);
  }, []);

  const nativeLayout = useNativeScroll || prefersReducedMotion;

  const currentAccent = getSectionAccentColor(activeIndex);

  return (
    <div ref={containerRef} className="relative w-full overflow-x-hidden bg-bg-dark">
      {nativeLayout ? (
        <div className="relative w-full">
          {sections.map((child, idx) => {
            const enhanced = React.cloneElement(child as React.ReactElement<TransitionSectionProps>, {
              isActive: true,
              stacked: true,
            });

            return (
              <div key={`section-anchor-${idx}`}>
                <ScrollReveal
                  sectionIndex={idx}
                  className="relative w-full scroll-mt-[calc(5rem+env(safe-area-inset-top,0px))]"
                >
                  <div
                    id={`section-anchor-${idx}`}
                    data-section-index={idx}
                    className="relative w-full"
                  >
                    {enhanced}
                  </div>
                </ScrollReveal>
              </div>
            );
          })}
        </div>
      ) : (
      <>
      {/* GSAP-pinned viewport (desktop only) — single DOM, no duplicate section ids */}
      <div ref={pinRef} className="relative w-full h-screen overflow-hidden bg-bg-dark z-40">
        
        {/* Dynamic section stack wrapper */}
        <div ref={pinWrapperRef} className="relative w-full h-full">
          
          {/* Render individual TransitionSections */}
          {sections.map((child, idx) => {
            // Philosophy uses split-reveal shell (index 5 after offer + case studies)
            if (idx === 6 && !prefersReducedMotion) {
              return (
                <div key={`split-shell-${idx}`} className="absolute inset-0 w-full h-full z-[13]">
                  
                  {/* Top Split segment half */}
                  <div
                    id="split-top-part"
                    className="absolute inset-x-0 top-0 h-1/2 overflow-hidden bg-bg-dark border-b border-neutral-200"
                    style={{ clipPath: 'inset(0 0 0 0)', transform: 'translateY(0)', willChange: 'transform, opacity' }}
                  >
                    <div className="absolute top-0 left-0 w-full h-[200%]">
                      {child}
                    </div>
                  </div>

                  {/* Bottom Split segment half */}
                  <div
                    id="split-bottom-part"
                    className="absolute inset-x-0 bottom-0 h-1/2 overflow-hidden bg-bg-dark border-t border-neutral-200"
                    style={{ clipPath: 'inset(0 0 0 0)', transform: 'translateY(0)', willChange: 'transform, opacity' }}
                  >
                    <div className="absolute bottom-0 left-0 w-full h-[200%] -top-[100%]">
                      {child}
                    </div>
                  </div>

                </div>
              );
            }

            return (
              <React.Fragment key={`pin-section-${idx}`}>
                {child}
              </React.Fragment>
            );
          })}

          {/* 2. Global overlay effects rendered as layers inside viewports */}
          
          {/* Gradient sweeps (midpoint trans layers) */}
          <div
            id="overlay-gradient-0"
            className="absolute inset-y-0 w-[40vw] z-[90] pointer-events-none opacity-40 mix-blend-screen"
            style={{
              background: `linear-gradient(90deg, transparent, ${getSectionAccentColor(0)}, #000, ${getSectionAccentColor(1)}, transparent)`,
              willChange: 'transform',
            }}
          />
          <div
            id="overlay-gradient-1"
            className="absolute inset-y-0 w-[40vw] z-[90] pointer-events-none opacity-45 mix-blend-screen"
            style={{
              background: `linear-gradient(90deg, transparent, ${getSectionAccentColor(1)}, #000, ${getSectionAccentColor(2)}, transparent)`,
              willChange: 'transform',
            }}
          />
          <div
            id="overlay-gradient-2"
            className="absolute inset-y-0 w-[40vw] z-[90] pointer-events-none opacity-40 mix-blend-screen"
            style={{
              background: `linear-gradient(90deg, transparent, ${getSectionAccentColor(2)}, #000, ${getSectionAccentColor(3)}, transparent)`,
              willChange: 'transform',
            }}
          />
          <div
            id="overlay-gradient-3"
            className="absolute inset-y-0 w-[40vw] z-[90] pointer-events-none opacity-40 mix-blend-screen"
            style={{
              background: `linear-gradient(90deg, transparent, ${getSectionAccentColor(3)}, #000, ${getSectionAccentColor(4)}, transparent)`,
              willChange: 'transform',
            }}
          />
          <div
            id="overlay-gradient-4"
            className="absolute inset-y-0 w-[40vw] z-[90] pointer-events-none opacity-40 mix-blend-screen"
            style={{
              background: `linear-gradient(90deg, transparent, ${getSectionAccentColor(4)}, #000, ${getSectionAccentColor(5)}, transparent)`,
              willChange: 'transform',
            }}
          />
          <div
            id="overlay-gradient-5"
            className="absolute inset-y-0 w-[40vw] z-[90] pointer-events-none opacity-40 mix-blend-screen"
            style={{
              background: `linear-gradient(90deg, transparent, ${getSectionAccentColor(5)}, #000, ${getSectionAccentColor(6)}, transparent)`,
              willChange: 'transform',
            }}
          />

          {/* Dynamic horizontal scan lines */}
          <div id="scanline-0" className="absolute left-0 w-full h-[2px] z-[91] pointer-events-none opacity-0 shadow-[0_0_15px_currentColor]" style={{ color: getSectionAccentColor(1), background: 'currentColor' }} />
          <div id="scanline-1" className="absolute left-0 w-full h-[2px] z-[91] pointer-events-none opacity-0 shadow-[0_0_15px_currentColor]" style={{ color: getSectionAccentColor(2), background: 'currentColor' }} />
          <div id="scanline-2" className="absolute left-0 w-full h-[2px] z-[91] pointer-events-none opacity-0 shadow-[0_0_15px_currentColor]" style={{ color: getSectionAccentColor(3), background: 'currentColor' }} />
          <div id="scanline-3" className="absolute left-0 w-full h-[2px] z-[91] pointer-events-none opacity-0 shadow-[0_0_15px_currentColor]" style={{ color: getSectionAccentColor(4), background: 'currentColor' }} />
          <div id="scanline-4" className="absolute left-0 w-full h-[2px] z-[91] pointer-events-none opacity-0 shadow-[0_0_15px_currentColor]" style={{ color: getSectionAccentColor(5), background: 'currentColor' }} />
          <div id="scanline-5" className="absolute left-0 w-full h-[2px] z-[91] pointer-events-none opacity-0 shadow-[0_0_15px_currentColor]" style={{ color: getSectionAccentColor(6), background: 'currentColor' }} />

          {/* Particle bursts at transition midpoint */}
          <div
            id="flash-0"
            className="absolute inset-0 z-[88] bg-[#00FF88]/[0.15] opacity-0 pointer-events-none mix-blend-color-dodge flex items-center justify-center"
          >
            <div className="flex gap-4">
              <Sparkles className="w-12 h-12 text-[#00FF88] animate-ping" />
            </div>
          </div>
          <div
            id="flash-2"
            className="absolute inset-0 z-[88] bg-[#D4A843]/[0.15] opacity-0 pointer-events-none mix-blend-color-dodge flex items-center justify-center"
          >
            <div className="flex gap-4">
              <Sparkles className="w-12 h-12 text-[#D4A843] animate-ping" />
            </div>
          </div>

          {/* Vignette pulse container */}
          <div
            id="vignette-pulse"
            className="absolute inset-0 pointer-events-none z-[92] opacity-0"
            style={{
              boxShadow: 'inset 0 0 100px rgba(0,0,0,0.85)',
              willChange: 'opacity',
            }}
          />

        </div>

      </div>
      </>
      )}

      <SectionNavSidebar
        activeIndex={activeIndex}
        sectionCount={numSections}
        onDotClick={handleDotClick}
        onManualOpen={handleManualOpen}
      />

      {/* Scroll idle indicator HUD — shown on all devices */}
      {true && (
        <>
        <div
          ref={scrollIndicatorRef}
          className={`fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-fixed safe-bottom flex flex-col items-center gap-1.5 transition-ui transform ${
            showIndicator ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
          }`}
        >
          {/* Chevron and active segment display */}
          <div
            className="flex items-center gap-2 px-4 py-2.5 min-h-11 rounded-lg border border-white/15 bg-[#0F1929]/95 backdrop-blur-md shadow-lg animate-bounce cursor-pointer text-[8px] font-mono tracking-widest uppercase transition-colors text-[#E8EDF5]"
            style={{ color: currentAccent, borderColor: `${currentAccent}33` }}
            onClick={() => handleDotClick(Math.min(activeIndex + 1, numSections - 1))}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleDotClick(Math.min(activeIndex + 1, numSections - 1));
              }
            }}
          >
            <span>SCROLL_TO_PROCEED</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </div>
          
          {/* Stop Scroll dynamic progress bar indicator */}
          <div className="w-24 h-[1.5px] bg-neutral-200 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-ui ease-out"
              style={{
                width: `${((activeIndex + 1) / numSections) * 100}%`,
                backgroundColor: currentAccent,
              }}
            />
          </div>
        </div>
        </>
      )}

      {/* Developer cognitive manual system blueprints overlay */}
      {isManualOpen && (
        <Suspense fallback={null}>
          <SkillsManualModal
            isOpen={isManualOpen}
            onClose={() => setIsManualOpen(false)}
          />
        </Suspense>
      )}

      {/* Custom Glitch Filter & styling */}
      <style>{`
        .glitch-screen {
          animation: glitchFrame 0.25s infinite;
          filter: contrast(1.15) brightness(1.1) saturate(1.1);
        }
        @keyframes glitchFrame {
          0% {
            clip-path: inset(0 0 0 0);
            transform: translate(0) skew(0deg);
          }
          10% {
            clip-path: inset(3% 0 85% 0);
            transform: translate(-4px, 3px) skew(-2deg);
          }
          20% {
            clip-path: inset(62% 0 10% 0);
            transform: translate(4px, -3px) skew(2deg);
          }
          30% {
            clip-path: inset(0 0 0 0);
            transform: translate(0) skew(0deg);
          }
          40% {
            clip-path: inset(41% 0 38% 0);
            transform: translate(-3px, -2px) skew(-1deg);
          }
          50% {
            clip-path: inset(18% 0 71% 0);
            transform: translate(3px, 4px) skew(1deg);
          }
          60% {
            clip-path: inset(0 0 0 0);
            transform: translate(0) skew(0deg);
          }
        }
      `}</style>
    </div>
  );
}
