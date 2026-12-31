import React, { useState, useRef, useEffect } from 'react';
import { Grid, ArrowRight, Workflow, Play, ExternalLink } from 'lucide-react';
import { ProjectItem } from '../types';
import sound from '../lib/sound';
import { mandeFilm } from '../lib/films/mande';
import { chessTalkFilm } from '../lib/films/chessTalk';
import { nagaFilmsPromo } from '../lib/films/nagaFilmsPromo';
import { apparelUrl } from '../lib/seo';
import baggyJpg from '../assets/images/baggy.jpg';
import baggyWebp from '../assets/images/baggy.webp';
import cyberCert from '../assets/certifications/cyber certi.png';
import sounddropImg from '../assets/images/showcase/sounddrop.jpg';
import nagapilotImg from '../assets/images/showcase/nagapilot.jpg';
import nagaAdsImg from '../assets/images/showcase/naga-ads.jpg';
import factorySkillImg from '../assets/images/showcase/nagacodex-factory.svg';
import nagaItCreatorImg from '../assets/images/showcase/naga-it-creator.svg';
import nagaCodexSkillsImg from '../assets/images/showcase/naga-codex-skills.jpg';
import openSeoLiteImg from '../assets/images/showcase/openseo-lite.jpg';
// Images hosted on CDN — not bundled as local assets
const mandeStill = 'https://pub.hyperagent.com/api/published/pbf01KZPTQR5E_N8HNQHXVBJ54QZ3W/5fb370d7-c2a2-472b-b5d5-067c04a7c926.png';
const agentsVisual = 'https://pub.hyperagent.com/api/published/pbf01KZPTRDDV_TEWN07GNEFC0VST8/1336563c-9871-4352-ac84-80077109751c.png';
import ProjectDetailModal from './ProjectDetailModal';
import FilmPreviewModal from './FilmPreviewModal';
import { useNavigate } from 'react-router-dom';

function videoMime(src: string): string {
  return src.endsWith('.webm') ? 'video/webm' : 'video/mp4';
}

interface WorkflowArea {
  id: string;
  number: string;
  title: string;
  description: string;
  tags: string[];
  accentClass: string;
  projectUrl?: string;
  projectLinks?: { label: string; url: string }[];
}

const workflowAreas: WorkflowArea[] = [
  {
    id: 'agents',
    number: '01',
    title: 'AI Agents & Automation',
    description:
      'Agent systems, Naga Pilot automation, and the Naga Codex engineering skill pipeline — scope → architect → develop → ship.',
    tags: ['Naga Pilot', 'Engineering Skills', 'OpenSEO-Lite', 'MCP'],
    accentClass: 'text-cyber',
    projectLinks: [
      { label: 'Naga Pilot', url: 'https://www.nagapilot.cloud/' },
      { label: 'Naga Codex Pilot', url: 'https://github.com/Nagacash/naga-codex-pilot' },
      { label: 'Punani Power Agent', url: 'https://github.com/Nagacash/Punani-Power-Agent' },
      { label: 'Engineering Skills', url: '/skills' },
      { label: 'Factory Skill', url: 'https://github.com/Nagacash/nagacodex-factory-skill' },
      { label: 'Naga IT Creator', url: 'https://github.com/Nagacash/naga-IT-creator' },
      { label: 'OpenSEO-Lite', url: 'https://openseo-lite-blush.vercel.app/' },
    ],
  },
  {
    id: 'cinema',
    number: '02',
    title: 'AI Cinema & Media',
    description:
      'Naga Films Studio: image generation, video synthesis, lip-sync, and cinema workflows you run yourself. Brand films and Sonic Micro-Ads sit beside it.',
    tags: ['Naga Films', 'Sonic Micro-Ads', 'Lip-sync', 'Cinema workflows'],
    accentClass: 'text-film',
    projectLinks: [
      { label: 'Naga Films Studio', url: 'https://www.naga-films.com/' },
      { label: 'Sonic Micro-Ads', url: 'https://www.naga-ads.shop/' },
    ],
  },
  {
    id: 'product',
    number: '03',
    title: 'Web & Product',
    description:
      'React apps, games, and product UIs — including NAGA IQ, a 3D chess club you can step into in the browser.',
    tags: ['NAGA IQ', 'React', 'TypeScript', 'Vercel', 'Three.js'],
    accentClass: 'text-dev',
    projectUrl: 'https://naga-iq.vercel.app/',
  },
  {
    id: 'security',
    number: '04',
    title: 'Security & Governance',
    description:
      'Pentests, smart-contract reviews, cryptographic signing systems, and AI governance so you know what to fix before launch.',
    tags: ['Pentesting', 'Ed25519', 'Smart contracts', 'Compliance'],
    accentClass: 'text-neutral-500',
    projectLinks: [
      { label: 'Cyber skills repo', url: 'https://github.com/Nagacash/NagaCodex-cyber-security' },
      { label: 'SoundDrop', url: 'https://sounddrop-nu.vercel.app/' },
    ],
  },
];

const projects: ProjectItem[] = [
  {
    id: 'p0films',
    title: 'Naga Films Studio',
    category: 'AI film',
    tags: ['Image gen', 'Video synth', 'Cinema workflows', 'Lip-sync'],
    thumbnail: nagaFilmsPromo.poster,
    videoSrc: nagaFilmsPromo.h264,
    videoFallbackSrc: nagaFilmsPromo.h264,
    tagline: 'Self-hostable AI video tools for cinema workflows.',
    detailLine:
      'Image generation, video synthesis, lip-sync, and production pipelines you can run yourself. Promo walkthrough of the studio.',
    ctaLabel: 'Watch promo',
    externalUrl: 'https://www.naga-films.com/',
  },
  {
    id: 'p0',
    title: 'Naga Pilot',
    category: 'Automation',
    tags: ['Canvas', 'AI steps', 'Durable runs', 'BYOK'],
    thumbnail: nagapilotImg,
    tagline: 'Canvas workflow automation — our own build, not n8n.',
    detailLine:
      'Drag triggers, AI steps and app actions onto a canvas. Your OpenAI or Anthropic keys, encrypted per org. Retries, week-long waits, and human approvals included.',
    ctaLabel: 'Open product',
    externalUrl: 'https://www.nagapilot.cloud/',
  },
  {
    id: 'p0b',
    title: 'Sonic Micro-Ads',
    category: 'Audio & Ads',
    tags: ['5–10s jingles', 'Animation', 'Sonic logo', 'From €290'],
    thumbnail: nagaAdsImg,
    tagline: 'Short musical ads that make a brand stick in 5–10 seconds.',
    detailLine:
      'SonIQ Studio service: custom jingle, matching animation, and a reusable sonic logo — mixed for mobile, ready for YouTube bumpers, Meta, TikTok, and your site. First concept in 1–2 working days. Hamburg & Zurich.',
    ctaLabel: 'See packages',
    externalUrl: 'https://www.naga-ads.shop/',
  },
  {
    id: 'p0c',
    title: 'NAGA IQ',
    category: 'Games',
    tags: ['3D chess', 'Rated matchmaking', 'AI opponents', 'Stockfish'],
    thumbnail: chessTalkFilm.poster,
    videoSrc: chessTalkFilm.h264,
    videoFallbackSrc: chessTalkFilm.h264,
    tagline: 'Chess you can step into — rooms, rated play, and talking AI.',
    detailLine:
      'Browser chess club with mood rooms, rated matchmaking, pass-and-play, and five AI opponents that explain their moves. Free to play.',
    ctaLabel: 'Watch demo',
    externalUrl: 'https://naga-iq.vercel.app/',
  },
  {
    id: 'p0skills',
    title: 'Naga Codex Skills',
    category: 'Open source',
    tags: ['Agent skills', 'Scope', 'Architect', 'Develop', 'Ship'],
    thumbnail: nagaCodexSkillsImg,
    tagline: 'Nine-phase engineering workflow for AI coding agents.',
    detailLine:
      'File-based skills: /scope → /audit → /architect → /develop → /check → /test → /document → /sync (+ /debug). State lives in docs/, not in chat.',
    ctaLabel: 'Open skills',
    externalUrl: '/skills',
  },
  {
    id: 'p0d',
    title: 'Naga Codex Factory Skill',
    category: 'Open source',
    tags: ['Agent skills', 'Isolate', 'Build', 'Prove', 'Ship'],
    thumbnail: factorySkillImg,
    tagline: 'Factory pipeline for AI coding agents — not a chatbot free-for-all.',
    detailLine:
      'Open skills that turn Claude/OpenCode into a repeatable production line: new-feature isolation, code structure, evidence-driven testing, before/after, greploop, and unslop.',
    ctaLabel: 'View repo',
    externalUrl: 'https://github.com/Nagacash/nagacodex-factory-skill',
  },
  {
    id: 'p0e',
    title: 'Naga IT Creator',
    category: 'Open source',
    tags: ['AI editor', 'Agents', 'LSP', 'Under 20 MB'],
    thumbnail: nagaItCreatorImg,
    tagline: 'Native AI code editor with agents, git, and debugging built in.',
    detailLine:
      'Lightweight editor on the biscuit engine — agentic edits, code intelligence, source control, and DAP debugging. Install with pip or uv and open a project in seconds.',
    ctaLabel: 'View repo',
    externalUrl: 'https://github.com/Nagacash/naga-IT-creator',
  },
  {
    id: 'p0f',
    title: 'OpenSEO-Lite',
    category: 'Open source',
    tags: ['MCP', 'SERP', 'Page audit', 'AI visibility'],
    thumbnail: openSeoLiteImg,
    tagline: 'Agent-native SEO — rankings, audits, and AI mention checks.',
    detailLine:
      'Four MCP tools for Claude, Cursor, Hermes, and Grok: live SERP search, on-page audit, site health score, and AI visibility. No Docker, no database — pip install and go.',
    ctaLabel: 'Open playground',
    externalUrl: 'https://openseo-lite-blush.vercel.app/',
  },
  {
    id: 'p1',
    title: 'Naga Codex — this site',
    category: 'Web & Product',
    tags: ['React 19', 'GSAP', 'TypeScript'],
    thumbnail: agentsVisual,
    tagline: 'Personal brand hub built from scratch.',
    detailLine: 'React 19, Tailwind v4, GSAP scroll-pinned transitions, multi-format video, structured SEO. Shipped solo from Hamburg.',
    ctaLabel: 'View source',
    externalUrl: 'https://github.com/Nagacash/nagacodex',
  },
  {
    id: 'p2',
    title: 'Mandé Oyapock',
    category: 'AI film',
    tags: ['Sora AI'],
    thumbnail: mandeStill,
    videoSrc: mandeFilm.webm,
    videoFallbackSrc: mandeFilm.h264,
    tagline: 'Generative AI short film.',
    detailLine: 'Text-to-video pipeline with custom sound design and cinematic grading.',
    ctaLabel: 'Watch',
  },
  {
    id: 'p3',
    title: 'Naga Outerwear',
    category: 'Streetwear',
    tags: ['450 GSM'],
    thumbnail: baggyJpg,
    thumbnailWebp: baggyWebp,
    externalUrl: apparelUrl,
    tagline: 'Technical streetwear capsule.',
    detailLine: 'Brutalist outerwear built for Hamburg — shop the full line at Naga Club.',
    ctaLabel: 'Shop',
  },
  {
    id: 'p4',
    title: 'Naga Codex Cyber Security',
    category: 'Security',
    tags: ['OWASP', 'GDPR', 'MCP', 'Agent Skills'],
    thumbnail: cyberCert,
    tagline: 'Defensive consulting skills for AI agents.',
    detailLine:
      '25 skills for authorized AppSec, AI/MCP hardening, EU compliance, and incident response. OWASP LLM and Agentic Top 10, bilingual EN/DE client reports.',
    ctaLabel: 'View repo',
    externalUrl: 'https://github.com/Nagacash/NagaCodex-cyber-security',
  },
  {
    id: 'p5',
    title: 'SoundDrop',
    category: 'Security',
    tags: ['Ed25519', 'Web Crypto', 'Content signing'],
    thumbnail: sounddropImg,
    tagline: 'Artist-owned music drops signed with browser-held Ed25519 keys.',
    detailLine:
      'Publish MP3s with metadata signed in-browser; only the public key hits the server. Listeners stream, download, and verify releases without a middleman catalog.',
    ctaLabel: 'Visit site',
    externalUrl: 'https://sounddrop-nu.vercel.app/',
  },
];

export default function WorkGrid() {
  const navigate = useNavigate();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [filmPreview, setFilmPreview] = useState<ProjectItem | null>(null);

  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});

  useEffect(() => {
    projects.forEach((project) => {
      if (!project.videoSrc) return;
      const video = videoRefs.current[project.id];
      if (!video) return;
      if (project.id === hoveredId) video.currentTime = 0;
      video.loop = true;
      video.muted = true;
      video.play().catch(() => {});
    });
  }, [hoveredId]);

  const handleCardClick = (proj: ProjectItem) => {
    sound.playClick();
    // Prefer in-page demo clip when present; product link stays in the film modal.
    if (proj.videoSrc) {
      sound.pauseForContent();
      setFilmPreview(proj);
      return;
    }
    if (proj.externalUrl) {
      if (proj.externalUrl.startsWith('/')) {
        navigate(proj.externalUrl);
        return;
      }
      window.open(proj.externalUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    setSelectedProject(proj);
  };

  const handleWorkflowLink = (e: React.MouseEvent, url: string) => {
    e.preventDefault();
    sound.playClick();
    if (url.startsWith('/')) {
      navigate(url);
      return;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <section
      id="work-section"
      data-section="culture"
      className="relative w-full min-h-dvh py-16 sm:py-20 px-4 sm:px-6 md:px-12 section-canvas border-t border-neutral-200/80"
    >
      <div className="relative z-10 w-full max-w-6xl mx-auto flex flex-col gap-16 md:gap-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex flex-col gap-3 max-w-xl">
            <div className="flex items-center gap-2 text-dev font-mono text-[9px] tracking-[0.3em] uppercase">
              <Workflow className="w-3.5 h-3.5" />
              <span>How I build</span>
            </div>
            <h2 className="font-display font-bold text-3xl md:text-5xl tracking-tight text-neutral-900 uppercase leading-none">
              Workflow<span className="text-neutral-500">.</span>
            </h2>
          </div>
          <p className="max-w-md type-manifesto text-sm text-neutral-800 leading-relaxed md:text-right">
            Agents, film, web, and security from Hamburg.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6">
          {workflowAreas.map((area) => (
            <article
              key={area.id}
              className="flex flex-col gap-4 p-6 sm:p-8 rounded-xl border border-neutral-200 bg-white hover:border-neutral-300 hover:shadow-sm transition-ui"
            >
              <div className="flex items-start justify-between gap-4">
                <span className={`font-mono text-xs tracking-[0.25em] uppercase ${area.accentClass}`}>
                  {area.number}
                </span>
              </div>

              <div className="flex flex-col gap-2">
                <h3 className="font-display font-semibold text-lg sm:text-xl text-neutral-900 tracking-tight">
                  {area.title}
                  <span className="text-neutral-400">.</span>
                </h3>
                <p className="type-manifesto text-sm text-neutral-700 leading-relaxed">
                  {area.description}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {area.tags.map((tag) => (
                  <span
                    key={tag}
                    className="font-mono text-[10px] uppercase tracking-wider text-neutral-600 border border-neutral-200 bg-neutral-50 px-2.5 py-1 rounded"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              {area.projectLinks?.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target={link.url.startsWith('/') ? undefined : '_blank'}
                  rel={link.url.startsWith('/') ? undefined : 'noopener noreferrer'}
                  onClick={(e) => handleWorkflowLink(e, link.url)}
                  className="inline-flex items-center gap-2 self-start text-sm type-manifesto text-neutral-700 hover:text-neutral-900 transition-colors pt-1"
                >
                  {link.label}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ))}
              {!area.projectLinks && area.projectUrl && (
                <a
                  href={area.projectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => sound.playClick()}
                  className="inline-flex items-center gap-2 self-start text-sm type-manifesto text-neutral-700 hover:text-neutral-900 transition-colors pt-1"
                >
                  View project
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </article>
          ))}
        </div>

        <div className="flex flex-col gap-3 max-w-xl pt-4 border-t border-neutral-200">
          <div className="flex items-center gap-2 text-culture font-mono text-[9px] tracking-[0.3em] uppercase">
            <Grid className="w-3.5 h-3.5" />
            <span>Selected work</span>
          </div>
          <h2 className="font-display font-bold text-3xl md:text-5xl tracking-tight text-neutral-900 uppercase leading-none">
            Codex <span className="text-neutral-500">projects</span>
          </h2>
        </div>

        <div className="flex flex-col gap-16 md:gap-24">
          {projects.map((proj, index) => {
            const isHovered = hoveredId === proj.id;
            const isFilm = proj.id === 'p2';

            return (
              <article
                key={proj.id}
                className={`group/card flex flex-col gap-5 w-full ${
                  index > 0 ? 'pt-16 md:pt-24 border-t border-neutral-200' : ''
                }`}
              >
                <div
                  role="button"
                  tabIndex={0}
                  aria-label={`${proj.ctaLabel ?? 'View'} ${proj.title}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleCardClick(proj);
                    }
                  }}
                  onMouseEnter={() => setHoveredId(proj.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => handleCardClick(proj)}
                  className={`group/preview relative overflow-hidden rounded-xl bg-white border border-neutral-200 transition-ui hover:border-neutral-400 hover:shadow-md cursor-pointer w-full ${
                    isFilm ? 'aspect-[16/9] max-w-5xl' : 'aspect-[4/3] sm:aspect-[3/2] max-w-3xl'
                  }`}
                >
                  {!proj.videoSrc && (
                    <picture>
                      {proj.thumbnailWebp && (
                        <source srcSet={proj.thumbnailWebp} type="image/webp" />
                      )}
                      <img
                        src={proj.thumbnail}
                        className={`w-full h-full object-cover transition-ui-slow ease-out group-hover/card:scale-[1.02] ${
                          isFilm
                            ? 'opacity-80 grayscale-[20%] group-hover/card:grayscale-0'
                            : 'opacity-90 grayscale-[15%]'
                        }`}
                        alt={proj.title}
                      />
                    </picture>
                  )}

                  {proj.videoSrc && (
                    <video
                      ref={(el) => {
                        videoRefs.current[proj.id] = el;
                      }}
                      className="absolute inset-0 w-full h-full object-cover transition-ui group-hover/card:scale-[1.01]"
                      muted
                      playsInline
                      autoPlay
                      loop
                      preload="metadata"
                      poster={proj.thumbnail}
                    >
                      <source src={proj.videoSrc} type={videoMime(proj.videoSrc)} />
                      {proj.videoFallbackSrc && proj.videoFallbackSrc !== proj.videoSrc && (
                        <source src={proj.videoFallbackSrc} type={videoMime(proj.videoFallbackSrc)} />
                      )}
                    </video>
                  )}

                  <div
                    className={`absolute inset-0 transition-opacity duration-300 pointer-events-none ${
                      isHovered ? 'opacity-100' : 'opacity-0'
                    } bg-black/35`}
                  />

                  <div
                    className={`absolute inset-0 flex items-center justify-center pointer-events-none transition-opacity duration-300 ${
                      isHovered ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 type-manifesto text-sm bg-[#0F1929] text-[#E8EDF5] px-4 py-2.5 rounded-lg border border-white/20 shadow-lg">
                      {proj.videoSrc ? (
                        <Play className="w-4 h-4 fill-neutral-900" />
                      ) : (
                        <ExternalLink className="w-4 h-4" />
                      )}
                      {proj.ctaLabel ?? 'View'}
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>

                  <div
                    className={`absolute top-3 right-3 pointer-events-none transition-opacity duration-300 ${
                      isHovered ? 'opacity-0' : 'opacity-100'
                    }`}
                  >
                    <span className="font-mono text-[9px] uppercase tracking-wider text-white/90 bg-black/50 backdrop-blur-sm px-2 py-1 rounded">
                      Click to {proj.ctaLabel?.toLowerCase() ?? 'open'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-2 px-1">
                  <h3 className="font-display font-semibold text-lg sm:text-xl text-neutral-900 tracking-tight">
                    {proj.title}
                  </h3>
                  {proj.tagline && (
                    <p className="type-manifesto text-sm text-neutral-800 font-normal leading-relaxed max-w-prose">
                      {proj.tagline}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => handleCardClick(proj)}
                    className="inline-flex items-center gap-2 self-start min-h-12 py-3 text-sm type-manifesto text-neutral-700 hover:text-neutral-900 transition-colors group-hover/card:text-neutral-900 group-hover/card:underline underline-offset-4"
                  >
                    {proj.ctaLabel ?? 'View'}
                    <ArrowRight className="w-4 h-4 transition-transform group-hover/card:translate-x-1" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        <p className="type-manifesto text-sm text-neutral-500 text-center md:text-left">
          More work on request. Email Maurice directly.
        </p>
      </div>

      <FilmPreviewModal
        project={filmPreview}
        onClose={() => {
          sound.resumeFromContent();
          setFilmPreview(null);
        }}
      />

      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
