// Fetches every source in content/feeds.json and writes public/feed.json, newest first.
// Runs before `vite build`, so the file is copied into dist/. A failing source is skipped.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Parser from 'rss-parser';

type Source = { name: string; source: string; url: string };
export type FeedItem = {
  source: string;
  author: string;
  title: string;
  url: string;
  published: string | null;
  videoId: string | null; // YouTube items: plays on the page
  excerpt: string; // other items: a short summary, linked to the original for the rest
};

const PER_SOURCE = 15;
const MAX_ITEMS = 200;
const EXCERPT_LENGTH = 220;
const YOUTUBE_ID = /(?:[?&]v=|\/shorts\/)([\w-]{11})/;

// Plain text, cut at a word boundary, so only a short teaser is stored.
const excerptOf = (text: string) => {
  const plain = text.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  if (plain.length <= EXCERPT_LENGTH) return plain;
  return `${plain.slice(0, EXCERPT_LENGTH).replace(/\s+\S*$/, '')}…`;
};

export async function buildFeed(root: string): Promise<number> {
  const sources: Source[] = JSON.parse(readFileSync(path.join(root, 'content/feeds.json'), 'utf8'));
  const parser = new Parser({ timeout: 10_000 });
  const results = await Promise.allSettled(sources.map((s) => parser.parseURL(s.url)));

  const items: FeedItem[] = [];
  results.forEach((result, i) => {
    if (result.status === 'rejected') {
      console.warn(`feed: skipped ${sources[i].name}: ${result.reason}`);
      return;
    }
    for (const item of result.value.items.slice(0, PER_SOURCE)) {
      if (!item.link || !item.title) continue;
      const videoId = sources[i].source === 'YouTube' ? (YOUTUBE_ID.exec(item.link)?.[1] ?? null) : null;
      items.push({
        source: sources[i].source,
        author: sources[i].name,
        title: item.title,
        url: item.link,
        published: item.isoDate ?? null,
        videoId,
        excerpt: videoId ? '' : excerptOf(item.contentSnippet ?? item.summary ?? ''),
      });
    }
  });

  items.sort((a, b) => (b.published ?? '').localeCompare(a.published ?? ''));
  const target = path.join(root, 'public/feed.json');
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, `${JSON.stringify(items.slice(0, MAX_ITEMS), null, 2)}\n`);
  return Math.min(items.length, MAX_ITEMS);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = path.resolve(path.dirname(process.argv[1]), '..');
  buildFeed(root).then((count) => console.log(`feed: ${count} item(s)`));
}
