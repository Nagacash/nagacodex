import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { caseStudies } from '../../content/caseStudies';
import { scrollToSection } from '../../lib/scrollNav';
import sound from '../../lib/sound';
import SoundToggle from '../SoundToggle';
import { apparelUrl } from '../../lib/seo';
import { SHOTS } from '../../lib/meCamera';
import fallbackImage from '../../assets/images/me-fullbody.webp';

const MeCanvas = lazy(() => import('./MeCanvas'));

/** Keeps the fallback image if the 3D chunk, the model or WebGL fails. */
class Guard extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

let webgl: boolean | undefined;
function hasWebGL() {
  webgl ??= Boolean(document.createElement('canvas').getContext('webgl2'));
  return webgl;
}

const ACCENTS = ['#00FF88', '#BD00FF', '#D4A843'] as const;

const CASES_INDEX = 2; // the case studies section

/** Cards that float over the opening screen. A path or URL is a link; none jumps to the case studies. */
const captions: { kicker: string; title: string; text: string; cta: string; href?: string }[] = [
  { kicker: 'What I do', title: 'Cyber Security', text: 'Security audits and hardening.', cta: 'Certificates', href: '/certificates' },
  { kicker: 'What I do', title: 'AI Cinema', text: 'AI shorts, loops, and sound.', cta: 'Naga Films', href: 'https://www.naga-films.com/' },
  { kicker: 'What I do', title: 'Web Development', text: 'React apps and APIs.', cta: 'Skills', href: '/skills' },
  { kicker: 'What I do', title: 'Street Culture', text: 'Brutalist streetwear from Hamburg.', cta: 'Shop', href: apparelUrl },
  ...caseStudies.map((study) => ({ kicker: study.label, title: study.title, text: study.role ?? '', cta: 'Read the case study' })),
];

/** A full-screen scroll moment with the 3D character. Screen 0 is the long opening. */
export default function CharacterStage({ shot, label }: { shot: 0 | 1 | 2; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [caption, setCaption] = useState(-1);
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const onReady = useCallback(() => setReady(true), []);
  const opening = shot === 0;
  const accent = ACCENTS[shot];

  useEffect(() => {
    if (caption >= 0) sound.playWhoosh();
  }, [caption]);

  // Only screens within one viewport hold a WebGL context.
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setNear(entry.isIntersecting);
        if (!entry.isIntersecting) setReady(false);
      },
      { rootMargin: '100% 0px' },
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!near) return;
    const update = () => {
      const node = ref.current!;
      const { top, height } = node.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -top / Math.max(1, height - window.innerHeight)));
      progress.current = p;
      if (!still) node.style.setProperty('--p', p.toFixed(3));
      if (opening) {
        // Captions fill the middle of the scroll; the name shows before and after.
        // Each card gets a quiet stretch before and after, with the character alone.
        const raw = ((p - 0.1) / 0.78) * captions.length;
        const step = Math.floor(raw);
        const quiet = raw - step < 0.18 || raw - step > 0.82;
        setCaption(p < 0.1 || step >= captions.length || quiet ? -1 : step);
      }
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [near, opening, still]);

  const words = label.split(' · ').flatMap((part) => (opening ? part.split(' ') : [part]));

  const giantWords = (size: string, slide: number) =>
    words.map((word, i) => (
      <span
        key={word}
        className={`whitespace-nowrap ${size} ${i % 2 ? 'text-transparent [-webkit-text-stroke:2px_var(--accent)]' : 'text-white'}`}
        style={{ transform: `translateX(calc((var(--p, 0.5) - 0.5) * ${i % 2 ? slide : -slide}vw))` }}
      >
        {word}
      </span>
    ));

  return (
    <div
      ref={ref}
      data-character-stage={shot}
      className={`relative bg-[#05070F] ${opening ? (still ? 'h-[500dvh]' : 'h-[1000dvh]') : still ? 'h-dvh' : 'h-[400dvh]'}`}
      style={{ '--accent': accent } as CSSProperties}
    >
      <div className="sticky top-0 h-dvh w-full overflow-hidden bg-[radial-gradient(ellipse_at_50%_45%,color-mix(in_srgb,var(--accent)_22%,#05070F),#05070F_70%)]">
        {opening && (
          <div
            aria-hidden="true"
            className={`absolute inset-0 flex flex-col items-center justify-center font-display font-black uppercase leading-[0.85] transition-opacity duration-500 ${caption >= 0 ? 'opacity-15' : 'opacity-100'}`}
          >
            {giantWords('text-[19vw]', 14)}
          </div>
        )}

        {!ready && (
          <img
            src={fallbackImage}
            alt="3D character of Maurice Holda"
            className="absolute inset-0 h-full w-full object-contain pt-24 pb-6 [filter:drop-shadow(0_0_22px_var(--accent))]"
          />
        )}
        {near && hasWebGL() && (
          <Guard>
            <Suspense fallback={null}>
              <div
                className="absolute inset-x-0 bottom-0 top-16 [filter:drop-shadow(0_0_22px_var(--accent))]"
                aria-hidden="true"
              >
                <MeCanvas shot={SHOTS[shot]} accent={accent} progress={progress} still={still} onReady={onReady} />
              </div>
            </Suspense>
          </Guard>
        )}

        {/* Soft edges, so the stage melts into the page instead of cutting. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-bg-dark to-transparent" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-bg-dark to-transparent" />

        <p className="sr-only">{label}</p>

        {/* Later screens name the sections in front of the character, so they stay readable. */}
        {!opening && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-28 flex flex-col items-center font-display font-black uppercase leading-[0.95] [text-shadow:0_0_24px_#05070F,0_2px_6px_#05070F]"
          >
            {giantWords('text-[6.8vw]', 2)}
          </div>
        )}

        {opening && (
          <>
            <div className="absolute left-4 top-20 z-10">
              <SoundToggle />
            </div>
            {captions.map((item, i) => {
              const className = `absolute bottom-24 inset-x-4 block rounded-2xl border border-white/15 bg-[#070D1A]/80 p-5 backdrop-blur-md transition-all duration-700 ease-out hover:border-[var(--accent)] focus-visible:border-[var(--accent)] md:bottom-auto md:top-1/2 md:w-[22rem] md:-translate-y-1/2 ${
                i % 2 ? 'md:left-auto md:right-24' : 'md:left-10 md:right-auto'
              } ${caption === i ? 'visible opacity-100' : 'invisible translate-y-8 opacity-0'}`;
              const body = (
                <>
                  <span className="block font-mono text-[10px] uppercase tracking-widest text-[var(--accent)]">{item.kicker}</span>
                  <h2 className="mt-2 font-display text-2xl font-bold text-white md:text-3xl">{item.title}</h2>
                  <span className="mt-2 block text-sm text-neutral-300">{item.text}</span>
                  <span className="mt-4 block font-mono text-[11px] uppercase tracking-widest text-[var(--accent)]">{item.cta} →</span>
                </>
              );
              if (item.href?.startsWith('/')) {
                return (
                  <Link key={item.title} to={item.href} className={className}>
                    {body}
                  </Link>
                );
              }
              return item.href ? (
                <a key={item.title} href={item.href} target="_blank" rel="noopener noreferrer" className={className}>
                  {body}
                </a>
              ) : (
                <a
                  key={item.title}
                  href="#case-studies"
                  onClick={(event) => {
                    event.preventDefault();
                    scrollToSection(CASES_INDEX);
                  }}
                  className={className}
                >
                  {body}
                </a>
              );
            })}
            <p
              className={`absolute inset-x-0 bottom-20 text-center font-mono text-[10px] uppercase tracking-[0.4em] text-white/70 animate-pulse ${caption >= 0 ? 'invisible' : ''}`}
            >
              Scroll
            </p>
          </>
        )}
      </div>
    </div>
  );
}
