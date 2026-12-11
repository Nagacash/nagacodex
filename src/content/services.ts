import { homepageOffer } from './homepageOffer';

export type ServiceEntry = {
  slug: string;
  label: string;
  title: string;
  summary: string;
  whoFor: string;
  entryTitle: string;
  entryText: string;
  /** Price shown only when confirmed; null hides the price line. */
  entryPriceEur: number | null;
  /** Booking link for a call; when null the page uses the mailto CTA. */
  bookingUrl: string | null;
  mailSubject: string;
  steps: string[];
};

export const services: ServiceEntry[] = [
  {
    slug: 'ai-agents',
    label: 'AI agents',
    title: 'AI agents and workflows',
    summary:
      'AI workflows that turn client inquiries into sent proposals, with a person approving every send.',
    whoFor:
      'Agencies, studios, event companies and project-based teams that answer client inquiries by hand.',
    entryTitle: 'AI Workflow Sprint',
    entryText:
      'One manual workflow in your business, turned into an AI-assisted one. You keep control: nothing goes to a client until a person on your team approves it.',
    entryPriceEur: homepageOffer.priceEur,
    bookingUrl: homepageOffer.bookingUrl,
    mailSubject: 'Naga Codex - AI Workflow Sprint',
    steps: [
      'Fit call: free; we check that the workflow fits a sprint.',
      'Proposal: you get a written scope and price.',
      'Sprint: I build, you test.',
      'Handover: walkthrough and guide.',
    ],
  },
  {
    slug: 'film',
    label: 'Film',
    title: 'AI cinema and film',
    summary: 'Generative AI films and video tools for cinema workflows, made in Hamburg.',
    whoFor: 'Brands, labels and creators who want a film made or a video concept developed.',
    entryTitle: 'Commission a film',
    entryText: 'Start with a scoping call. We agree the story, length and budget before anything is built.',
    entryPriceEur: null,
    bookingUrl: null,
    mailSubject: 'Naga Codex - AI Cinema Commission',
    steps: [
      'Scoping call: story, length, audience and budget.',
      'Proposal: a written scope and price.',
      'Production: concept, render and cut.',
      'Delivery: final files and usage notes.',
    ],
  },
  {
    slug: 'web',
    label: 'Web development',
    title: 'Web development',
    summary: 'Custom websites and web apps, built by one person in Hamburg, from design to launch.',
    whoFor: 'Businesses that need a site or app built around how they sell.',
    entryTitle: 'Web project',
    entryText: 'Start with a scoping call. We agree the pages, features and timeline before the build starts.',
    entryPriceEur: null,
    bookingUrl: null,
    mailSubject: 'Naga Codex - Web Development Project',
    steps: [
      'Scoping call: goals, pages and features.',
      'Proposal: a written scope and price.',
      'Build: design, development and testing.',
      'Launch: hosting setup and handover.',
    ],
  },
  {
    slug: 'security',
    label: 'Security',
    title: 'Cybersecurity audits',
    summary: 'An audit of your stack: what is exposed, what to fix first, and how to check it again.',
    whoFor: 'Small teams and founders who run their own systems and want a clear list of risks.',
    entryTitle: 'Stack audit',
    entryText: 'Start with a scoping call. We agree which systems are in scope before the audit starts.',
    entryPriceEur: null,
    bookingUrl: null,
    mailSubject: 'Naga Codex - Cybersecurity Auditing',
    steps: [
      'Scoping call: which systems are in scope.',
      'Audit: review of exposure and configuration.',
      'Report: ranked findings with fixes.',
      'Follow-up: a second check after the fixes.',
    ],
  },
];

export function findService(slug: string | undefined): ServiceEntry | undefined {
  return services.find((service) => service.slug === slug);
}
