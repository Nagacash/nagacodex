import { lazy, Suspense } from 'react';
import TransitionSection from '../components/TransitionSection';
import Hero from '../components/Hero';
import OfferSection from '../components/OfferSection';
import CaseStudiesSection from '../components/CaseStudiesSection';
import TrueQuillSection from '../components/TrueQuillSection';
import { heroIntro, philosophyAmbient, whoAmbient } from '../lib/films';

const WhoSection = lazy(() => import('../components/WhoSection'));
const WorkGrid = lazy(() => import('../components/WorkGrid'));
const Philosophy = lazy(() => import('../components/Philosophy'));
const ShowcaseCarousel = lazy(() => import('../components/ShowcaseCarousel'));
const StudioEcosystem = lazy(() => import('../components/StudioEcosystem'));
const Woodland360Section = lazy(() => import('../components/Woodland360Section'));
const NagaStudioSection = lazy(() => import('../components/NagaStudioSection'));
const NagaRadioSection = lazy(() => import('../components/NagaRadioSection'));
const Contact = lazy(() => import('../components/Contact'));

const SectionFallback = () => (
  <div className="min-h-dvh w-full bg-bg-dark flex items-center justify-center">
    <span className="font-mono text-[10px] text-[#8B9BB4] uppercase tracking-widest animate-pulse">
      Loading…
    </span>
  </div>
);

/** The homepage sections, in order. Used by both `/` and `/me`. */
export const homeSections = [
  <TransitionSection
    key="hero"
    id="hero"
    transitionType="push-fade"
    accentColor="#00FF88"
    index={0}
    bgVideoMp4={heroIntro.h264}
  >
    <Hero />
  </TransitionSection>,

  <TransitionSection
    key="offer"
    id="offer"
    transitionType="push-fade"
    accentColor="#00FF88"
    index={1}
  >
    <OfferSection />
  </TransitionSection>,

  <TransitionSection
    key="case-studies"
    id="case-studies"
    transitionType="scale-blur"
    accentColor="#BD00FF"
    index={2}
  >
    <CaseStudiesSection />
  </TransitionSection>,

  <TransitionSection
    key="truequill"
    id="truequill"
    transitionType="scale-blur"
    accentColor="#D4A843"
    index={3}
  >
    <TrueQuillSection />
  </TransitionSection>,

  <TransitionSection
    key="who"
    id="who"
    transitionType="horizontal-slide"
    accentColor="#FF6B35"
    index={4}
    bgVideoWebm={whoAmbient.webm}
    bgVideoMp4={whoAmbient.h264}
  >
    <Suspense fallback={<SectionFallback />}>
      <WhoSection />
    </Suspense>
  </TransitionSection>,

  <TransitionSection key="work" id="work" transitionType="scale-blur" accentColor="#BD00FF" index={5}>
    <Suspense fallback={<SectionFallback />}>
      <WorkGrid />
    </Suspense>
  </TransitionSection>,

  <TransitionSection
    key="philosophy"
    id="philosophy"
    transitionType="split-reveal"
    accentColor="#D4A843"
    index={6}
    bgVideoWebm={philosophyAmbient.webm}
    bgVideoMp4={philosophyAmbient.h264}
  >
    <Suspense fallback={<SectionFallback />}>
      <Philosophy />
    </Suspense>
  </TransitionSection>,

  <TransitionSection key="showcase" id="showcase" transitionType="scale-blur" accentColor="#D4A843" index={7}>
    <Suspense fallback={<SectionFallback />}>
      <ShowcaseCarousel />
    </Suspense>
  </TransitionSection>,

  <TransitionSection key="ecosystem" id="ecosystem" transitionType="horizontal-slide" accentColor="#D4A843" index={8}>
    <Suspense fallback={<SectionFallback />}>
      <StudioEcosystem />
    </Suspense>
  </TransitionSection>,

  <TransitionSection key="woodland360" id="woodland360" transitionType="horizontal-slide" accentColor="#D4A843" index={9}>
    <Suspense fallback={<SectionFallback />}>
      <Woodland360Section />
    </Suspense>
  </TransitionSection>,

  <TransitionSection key="studio" id="studio" transitionType="scale-blur" accentColor="#D4A843" index={10}>
    <Suspense fallback={<SectionFallback />}>
      <NagaStudioSection />
    </Suspense>
  </TransitionSection>,

  <TransitionSection key="radio" id="radio" transitionType="scale-blur" accentColor="#D4A843" index={11}>
    <Suspense fallback={<SectionFallback />}>
      <NagaRadioSection />
    </Suspense>
  </TransitionSection>,

  <TransitionSection key="contact" id="contact" transitionType="push-fade" accentColor="#3B82F6" index={12}>
    <Suspense fallback={<SectionFallback />}>
      <Contact />
    </Suspense>
  </TransitionSection>,
];
