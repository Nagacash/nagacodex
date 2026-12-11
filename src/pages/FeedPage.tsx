import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

type FeedItem = {
  source: string;
  author: string;
  title: string;
  url: string;
  published: string | null;
  videoId: string | null;
  excerpt: string;
};

const formatDate = (published: string | null) =>
  published ? new Date(published).toLocaleDateString('en-GB', { dateStyle: 'medium' }) : '';

// Same pattern as the blog: the player loads only after the reader presses play.
function VideoItem({ item }: { item: FeedItem }) {
  const [playing, setPlaying] = useState(false);
  return (
    <>
      {playing ? (
        <iframe
          className="mt-3 aspect-video w-full rounded-md border-0"
          src={`https://www.youtube-nocookie.com/embed/${item.videoId}?autoplay=1`}
          title={item.title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="mt-3 flex aspect-video w-full items-center justify-center rounded-md border border-cyber/50 bg-neutral-950 font-mono text-xs uppercase tracking-widest text-white hover:border-cyber"
        >
          ▶ Play video
        </button>
      )}
      <p className="mt-2 font-semibold text-white">{item.title}</p>
      <a
        href={item.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-1 inline-block text-xs text-neutral-500 hover:text-cyber"
      >
        Watch on YouTube ↗
      </a>
    </>
  );
}

export default function FeedPage() {
  const [items, setItems] = useState<FeedItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [tab, setTab] = useState('All');

  useEffect(() => {
    fetch('/feed.json')
      .then((response) => {
        if (!response.ok) throw new Error(`feed.json ${response.status}`);
        return response.json() as Promise<FeedItem[]>;
      })
      .then(setItems)
      .catch(() => setFailed(true));
  }, []);

  const tabs = useMemo(() => ['All', ...new Set((items ?? []).map((item) => item.source))], [items]);
  const shown = useMemo(
    () => (items ?? []).filter((item) => tab === 'All' || item.source === tab),
    [items, tab],
  );

  return (
    <main className="min-h-dvh bg-bg-dark px-5 py-16 text-neutral-200">
      <div className="mx-auto max-w-2xl">
        <Link to="/" className="font-mono text-xs uppercase tracking-widest text-cyber">
          ← Home
        </Link>
        <h1 className="mt-6 text-3xl font-bold text-white">Curated Feed</h1>
        <p className="mt-2 text-neutral-400">
          Latest posts from creators we follow. Videos play here; articles open at the source.
        </p>

        <div role="tablist" className="mt-6 flex flex-wrap gap-2">
          {tabs.map((name) => (
            <button
              key={name}
              type="button"
              role="tab"
              aria-selected={tab === name}
              onClick={() => setTab(name)}
              className={`min-h-[44px] rounded-md border px-3 font-mono text-xs uppercase tracking-wider ${
                tab === name ? 'border-cyber text-white' : 'border-neutral-700 text-neutral-400'
              }`}
            >
              {name}
            </button>
          ))}
        </div>

        {failed && <p className="mt-8 text-neutral-400">The feed is unavailable right now.</p>}
        {!failed && items === null && <p className="mt-8 text-neutral-400">Loading…</p>}
        {items !== null && shown.length === 0 && <p className="mt-8 text-neutral-400">No items yet.</p>}

        <ul className="mt-8 space-y-4">
          {shown.map((item) => (
            <li key={item.url} className="rounded-lg border border-neutral-800 p-4">
              <p className="font-mono text-xs text-neutral-500">
                {item.author} · {item.source}
                {item.published ? ` · ${formatDate(item.published)}` : ''}
              </p>
              {item.videoId ? (
                <VideoItem item={item} />
              ) : (
                <>
                  <p className="mt-1 font-semibold text-white">{item.title}</p>
                  {item.excerpt && <p className="mt-2 text-sm text-neutral-400">{item.excerpt}</p>}
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-block font-mono text-xs uppercase tracking-wider text-cyber hover:text-white"
                  >
                    Read on {item.author} ↗
                  </a>
                </>
              )}
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
