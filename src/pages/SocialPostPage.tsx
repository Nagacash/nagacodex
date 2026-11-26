import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  fetchSocialConfig,
  fetchSocialSession,
  logoutSocial,
  publishSocial,
  type FreePlatform,
  type PlatformConfigRow,
  type PublishTargetResult,
} from '../lib/socialApi';

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.includes(',') ? result.split(',')[1]! : result;
      resolve(base64);
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function mediaKindFromFile(file: File): 'image' | 'video' | 'document' {
  if (file.type.startsWith('video/')) return 'video';
  if (file.type.startsWith('image/')) return 'image';
  return 'document';
}

function normalizeYoutubeLink(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const withProto = trimmed.startsWith('http') ? trimmed : `https://${trimmed}`;
    const url = new URL(withProto);
    const host = url.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') {
      const id = url.pathname.replace(/^\//, '').split('/')[0];
      return id ? `https://www.youtube.com/watch?v=${id}` : trimmed;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      return url.toString();
    }
  } catch {
    /* keep raw */
  }
  return trimmed;
}

function isLikelyYoutubeUrl(value: string): boolean {
  return /youtube\.com|youtu\.be/i.test(value);
}

export default function SocialPostPage() {
  const navigate = useNavigate();
  const [platforms, setPlatforms] = useState<PlatformConfigRow[]>([]);
  const [selected, setSelected] = useState<Record<FreePlatform, boolean>>({
    bluesky: false,
    linkedin: false,
    threads: false,
    instagram: false,
    tiktok: false,
    youtube: false,
  });
  const [text, setText] = useState('');
  const [youtubeLink, setYoutubeLink] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [youtubeTitle, setYoutubeTitle] = useState('');
  const [youtubeVisibility, setYoutubeVisibility] = useState<'private' | 'unlisted' | 'public'>('unlisted');
  const [youtubeKids, setYoutubeKids] = useState(false);
  const [tiktokPrivacy, setTiktokPrivacy] = useState<
    'SELF_ONLY' | 'MUTUAL_FOLLOW_FRIENDS' | 'FOLLOWER_OF_CREATOR' | 'PUBLIC_TO_EVERYONE'
  >('SELF_ONLY');
  const [tiktokConsent, setTiktokConsent] = useState(false);
  const [outcomes, setOutcomes] = useState<PublishTargetResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const textRef = useRef<HTMLTextAreaElement>(null);

  const configured = useMemo(() => platforms.filter((p) => p.configured), [platforms]);

  useEffect(() => {
    void (async () => {
      const session = await fetchSocialSession();
      if (!session.authenticated) {
        navigate('/social/login', { replace: true });
        return;
      }
      const cfg = await fetchSocialConfig();
      setPlatforms(cfg.platforms);
      const next = { ...selected };
      for (const row of cfg.platforms) {
        if (row.configured) next[row.id] = true;
      }
      setSelected(next);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]);

  function toggle(platform: FreePlatform) {
    setSelected((s) => ({ ...s, [platform]: !s[platform] }));
  }

  function wrapSelectionWithBoldMarkers() {
    const el = textRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    if (start === end) return;
    const before = text.slice(0, start);
    const middle = text.slice(start, end);
    const after = text.slice(end);
    const next = `${before}**${middle}**${after}`;
    setText(next);
    const cursor = start + middle.length + 4;
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(cursor, cursor);
    });
  }

  async function onLogout() {
    await logoutSocial();
    navigate('/social/login', { replace: true });
  }

  function composeBodyText(): string {
    const base = text.trim();
    const link = normalizeYoutubeLink(youtubeLink);
    if (!link) return base;
    if (!base) return link;
    if (base.includes(link)) return base;
    return `${base}\n\n${link}`;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setOutcomes(null);
    const bodyText = composeBodyText();
    const targets = configured
      .filter((p) => selected[p.id])
      .map((p) => {
        const options: Record<string, unknown> = {};
        if (p.id === 'youtube') {
          options.title = youtubeTitle.trim() || bodyText.slice(0, 80) || 'Post';
          options.visibility = youtubeVisibility;
          options.madeForKids = youtubeKids;
        }
        if (p.id === 'tiktok') {
          options.privacy = tiktokPrivacy;
          options.consentGiven = tiktokConsent;
        }
        return { platform: p.id, options: Object.keys(options).length ? options : undefined };
      });

    if (!targets.length) {
      setError('Select at least one configured platform.');
      return;
    }
    if (youtubeLink.trim() && !isLikelyYoutubeUrl(normalizeYoutubeLink(youtubeLink))) {
      setError('YouTube link should look like https://www.youtube.com/watch?v=… or https://youtu.be/…');
      return;
    }
    if (!bodyText && !file) {
      setError('Add caption text, a YouTube link, or a media file.');
      return;
    }
    if (selected.youtube && (!file || !file.type.startsWith('video/'))) {
      setError('YouTube requires one video clip — attach an MP4 or other video file.');
      return;
    }
    if (selected.linkedin && file?.type.startsWith('image/') && !['image/jpeg', 'image/png', 'image/gif'].includes(file.type)) {
      setError('LinkedIn images must be JPEG, PNG, or GIF (not WebP/HEIC).');
      return;
    }

    setBusy(true);
    try {
      let media: Awaited<Parameters<typeof publishSocial>[0]>['media'];
      if (file) {
        media = [
          {
            kind: mediaKindFromFile(file),
            mimeType: file.type || 'application/octet-stream',
            filename: file.name,
            base64: await fileToBase64(file),
          },
        ];
      }
      const result = await publishSocial({ text: bodyText, targets, media });
      setOutcomes(result.outcomes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Publish failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-dvh bg-bg-dark text-text-main px-4 py-10">
      <div className="max-w-2xl mx-auto flex flex-col gap-6">
        <header className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] tracking-[0.25em] uppercase text-culture">Private · no AI</p>
            <h1 className="font-display text-3xl font-bold text-[#E8EDF5]">Publish</h1>
            <p className="text-sm text-text-muted mt-1">
              Direct posts to free platform APIs. You write the copy; nothing is sent to an LLM.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void onLogout()}
            className="font-mono text-[10px] uppercase tracking-wider text-text-muted hover:text-[#E8EDF5]"
          >
            Sign out
          </button>
        </header>

        <form onSubmit={onSubmit} className="flex flex-col gap-5 rounded-xl border border-white/10 bg-surface p-6">
          <label className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-text-muted">Text</span>
              {selected.linkedin && (
                <button
                  type="button"
                  onClick={wrapSelectionWithBoldMarkers}
                  className="font-mono text-[10px] uppercase tracking-wider text-culture hover:text-[#E8EDF5] border border-culture/40 rounded px-2 py-1"
                  title="Wrap selection in **bold** (rendered as Unicode bold on LinkedIn)"
                >
                  Bold **
                </button>
              )}
            </div>
            <textarea
              ref={textRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={6}
              className="rounded-lg border border-white/15 bg-[#070D1A] px-3 py-2 text-[#E8EDF5] focus:border-culture outline-none resize-y"
              placeholder="Draft copy… Use **double asterisks** for LinkedIn emphasis."
            />
            {selected.linkedin && (
              <p className="text-xs text-text-muted">
                LinkedIn: wrap phrases in <code className="text-culture/90">**like this**</code> — they publish as bold-style Unicode text.
              </p>
            )}
          </label>

          <label className="flex flex-col gap-2 rounded-lg border border-white/10 bg-[#070D1A]/60 p-4">
            <span className="font-mono text-[10px] uppercase tracking-wider text-culture">YouTube link</span>
            <input
              type="url"
              inputMode="url"
              autoComplete="off"
              value={youtubeLink}
              onChange={(e) => setYoutubeLink(e.target.value)}
              onPaste={(e) => {
                const pasted = e.clipboardData.getData('text').trim();
                if (!pasted || !isLikelyYoutubeUrl(pasted)) return;
                e.preventDefault();
                setYoutubeLink(normalizeYoutubeLink(pasted));
              }}
              placeholder="https://www.youtube.com/watch?v=… or youtu.be/…"
              className="rounded-lg border border-white/15 bg-[#0F1929] px-3 py-2.5 text-sm text-[#E8EDF5] focus:border-culture outline-none"
            />
            <p className="text-xs text-text-muted leading-relaxed">
              Paste your public watch URL here — not the video file. We append it to the caption on{' '}
              <strong className="font-normal text-[#E8EDF5]">LinkedIn</strong> (link preview) and to the{' '}
              <strong className="font-normal text-[#E8EDF5]">YouTube</strong> description when you upload a clip.
              Upload the MP4 under Media only when publishing to YouTube.
            </p>
            {youtubeLink.trim() && composeBodyText() !== text.trim() && (
              <p className="text-[11px] font-mono text-text-muted break-all border-t border-white/10 pt-2">
                Will publish with link: {normalizeYoutubeLink(youtubeLink)}
              </p>
            )}
          </label>

          <label className="flex flex-col gap-2">
            <span className="font-mono text-[10px] uppercase tracking-wider text-text-muted">Media (optional)</span>
            <input
              type="file"
              accept="video/*,image/jpeg,image/png,image/gif,.pdf"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="text-sm text-text-muted file:mr-3 file:rounded file:border-0 file:bg-culture/20 file:px-3 file:py-1.5 file:text-[#E8EDF5]"
            />
            {selected.youtube && (
              <p className="text-xs text-text-muted">
                YouTube: attach one video clip only; publish with YouTube as the sole platform checked.
              </p>
            )}
            {selected.linkedin && !selected.youtube && (
              <p className="text-xs text-text-muted">
                LinkedIn: one image (JPEG/PNG/GIF) or one video per post. We wait for LinkedIn processing before publishing.
              </p>
            )}
          </label>

          <fieldset className="flex flex-col gap-2">
            <legend className="font-mono text-[10px] uppercase tracking-wider text-text-muted mb-1">Platforms</legend>
            {configured.length === 0 && (
              <p className="text-sm text-text-muted">No platforms configured on the server yet.</p>
            )}
            {configured.map((p) => (
              <label key={p.id} className="flex items-center gap-2 text-sm capitalize">
                <input
                  type="checkbox"
                  checked={selected[p.id]}
                  onChange={() => toggle(p.id)}
                  className="accent-culture"
                />
                {p.id}
              </label>
            ))}
          </fieldset>

          {selected.youtube && (
            <div className="rounded-lg border border-white/10 p-4 flex flex-col gap-3">
              <p className="font-mono text-[10px] uppercase tracking-wider text-film">YouTube options</p>
              <input
                value={youtubeTitle}
                onChange={(e) => setYoutubeTitle(e.target.value)}
                placeholder="Title"
                className="rounded border border-white/15 bg-[#070D1A] px-3 py-2 text-sm"
              />
              <select
                value={youtubeVisibility}
                onChange={(e) => setYoutubeVisibility(e.target.value as typeof youtubeVisibility)}
                className="rounded border border-white/15 bg-[#070D1A] px-3 py-2 text-sm"
              >
                <option value="private">Private</option>
                <option value="unlisted">Unlisted</option>
                <option value="public">Public</option>
              </select>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={youtubeKids} onChange={(e) => setYoutubeKids(e.target.checked)} />
                Made for kids
              </label>
            </div>
          )}

          {selected.tiktok && (
            <div className="rounded-lg border border-white/10 p-4 flex flex-col gap-3">
              <p className="font-mono text-[10px] uppercase tracking-wider text-film">TikTok options</p>
              <select
                value={tiktokPrivacy}
                onChange={(e) => setTiktokPrivacy(e.target.value as typeof tiktokPrivacy)}
                className="rounded border border-white/15 bg-[#070D1A] px-3 py-2 text-sm"
              >
                <option value="SELF_ONLY">Self only</option>
                <option value="MUTUAL_FOLLOW_FRIENDS">Mutual follow friends</option>
                <option value="FOLLOWER_OF_CREATOR">Followers</option>
                <option value="PUBLIC_TO_EVERYONE">Public</option>
              </select>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={tiktokConsent} onChange={(e) => setTiktokConsent(e.target.checked)} />
                Consent given
              </label>
            </div>
          )}

          {error && <p className="text-sm text-film">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="rounded-lg bg-culture/90 hover:bg-culture text-[#070D1A] font-display font-bold py-3 uppercase tracking-wider text-sm disabled:opacity-50"
          >
            {busy ? 'Publishing…' : 'Publish'}
          </button>
        </form>

        {outcomes && (
          <ul className="flex flex-col gap-2 rounded-xl border border-white/10 bg-[#0F1929] p-4">
            {outcomes.map((o) => (
              <li key={`${o.platform}-${o.accountId}`} className="text-sm font-mono">
                <span className="uppercase text-culture">{o.platform}</span>
                {' — '}
                <span>{o.status}</span>
                {o.postId && <span className="text-text-muted"> · id {o.postId}</span>}
                {o.message && <span className="text-text-muted"> · {o.message}</span>}
              </li>
            ))}
          </ul>
        )}

        <Link to="/" className="text-xs text-text-muted hover:text-[#E8EDF5]">
          Back to site
        </Link>
      </div>
    </div>
  );
}
