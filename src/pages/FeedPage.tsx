import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

type FeedItem = { source: string; author: string; title: string; url: string; published: string | null };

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
          Latest posts from creators we follow. Every item links to the original.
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
                {item.published
                  ? ` · ${new Date(item.published).toLocaleDateString('en-GB', { dateStyle: 'medium' })}`
                  : ''}
              </p>
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 block font-semibold text-white hover:text-cyber"
              >
                {item.title}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
