// Builds the static blog into dist/blog from content/blog/*.md.
// Preview drafts locally with: BLOG_DRAFTS=1 npm run build
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';
import { contactEmail } from '../src/lib/seo.ts';

const SITE = 'https://www.nagacodex.cloud';
const FONTS =
  'https://fonts.googleapis.com/css2?family=Outfit:wght@400;600&family=JetBrains+Mono&family=Syne:wght@700;800&display=swap';

export type Post = { slug: string; title: string; description: string; date: string; draft: boolean; body: string; cover?: string; keywords: string[] };

export function parsePost(file: string, source: string): Post {
  const slug = path.basename(file, '.md');
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) throw new Error(`${file}: use only a-z, 0-9 and hyphens in the file name`);
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) throw new Error(`${file}: missing frontmatter`);
  const meta = Object.fromEntries(
    match[1]
      .split(/\r?\n/)
      .filter((line) => line.includes(':'))
      .map((line) => {
        const at = line.indexOf(':');
        return [line.slice(0, at).trim(), line.slice(at + 1).trim().replace(/^(["'])(.*)\1$/, '$2')];
      }),
  );
  for (const key of ['title', 'description', 'date', 'keywords']) {
    if (!meta[key]) throw new Error(`${file}: missing "${key}"`);
  }
  const { title, description, date } = meta;
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    throw new Error(`${file}: "date" must be a real date as YYYY-MM-DD`);
  }
  // The first keyword is the main search phrase: search and AI engines must find it where it counts.
  const keywords = meta.keywords.split(',').map((word) => word.trim()).filter(Boolean);
  const main = keywords[0]?.toLowerCase();
  if (!main) throw new Error(`${file}: missing "keywords"`);
  for (const [place, text] of [['title', title], ['description', description], ['text', match[2]]]) {
    if (!text.toLowerCase().includes(main)) throw new Error(`${file}: main keyword "${keywords[0]}" is missing from the ${place}`);
  }
  return { keywords, slug, title, description, date, draft: meta.draft === 'true', body: match[2], cover: meta.cover };
}

const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// A line `::youtube <id> <title>` becomes a link that loads the player only when clicked,
// so nothing is requested from YouTube before the reader asks for it.
export const embedVideos = (markdown: string) =>
  markdown.replace(
    /^::youtube ([\w-]{11}) (.+)$/gm,
    (_, id: string, title: string) =>
      `<a class="video" href="https://www.youtube.com/watch?v=${id}" data-id="${id}" data-title="${escape(title)}"><b>Play video</b><span>${escape(title)}</span><small>Plays via YouTube. Pressing play shares data with Google.</small></a>`,
  );

const VIDEO_SCRIPT = `<script>document.addEventListener('click',function(e){var a=e.target.closest('a.video');if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();var f=document.createElement('iframe');f.className='video';f.src='https://www.youtube-nocookie.com/embed/'+a.dataset.id+'?autoplay=1';f.title=a.dataset.title;f.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';f.referrerPolicy='strict-origin-when-cross-origin';a.replaceWith(f)})</script>`;

const readingTime = (body: string) => `${Math.max(1, Math.round(body.split(/\s+/).length / 200))} min read`;

const coverImage = (post: Post, className: string) =>
  post.cover ? `<img class="${className}" src="${escape(post.cover)}" alt="" width="1200" height="500">` : '';

const formatDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { dateStyle: 'long', timeZone: 'UTC' });

function page(title: string, description: string, url: string, main: string, type = 'website', jsonLd?: object) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title>
<meta name="description" content="${escape(description)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="${type}">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/og-image.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="alternate" type="application/rss+xml" title="Naga Codex Blog" href="/blog/rss.xml">
<link rel="icon" href="/logo.png">
<link rel="stylesheet" href="${FONTS.replace(/&/g, '&amp;')}">
<style>
:root{--bg:#070D1A;--surface:#0F1929;--text:#E8EDF5;--muted:#8B9BB4;--gold:#D4A843;--green:#00FF88;--line:rgba(255,255,255,.1);--mono:"JetBrains Mono",ui-monospace,monospace;--display:Syne,sans-serif}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:flex;flex-direction:column;background:var(--bg) radial-gradient(ellipse 100% 60% at 50% -10%,rgba(0,255,136,.07),transparent 55%) no-repeat;color:var(--text);font:1.125rem/1.7 Outfit,system-ui,sans-serif;overflow-wrap:break-word;-webkit-font-smoothing:antialiased}
a{color:var(--green);text-underline-offset:.2em}
a:focus-visible{outline:2px solid var(--green);outline-offset:3px}
.bar{position:sticky;top:0;z-index:5;border-bottom:1px solid var(--line);background:rgba(7,13,26,.92);backdrop-filter:blur(12px)}
.wrap{width:100%;max-width:46rem;margin:0 auto;padding-inline:1.25rem}
.bar .wrap,footer .wrap{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.75rem 1.5rem;max-width:64rem}
.bar .wrap{padding-block:.85rem}
.brand{display:flex;align-items:center;gap:.75rem;color:var(--text);text-decoration:none;font:800 1.15rem/1 var(--display)}
.brand img{height:44px;width:auto}
.brand b{color:var(--gold)}
nav{display:flex;gap:.25rem}
nav a{display:flex;align-items:center;min-height:44px;padding:0 .6rem;font:.7rem var(--mono);letter-spacing:.14em;text-transform:uppercase;text-decoration:none;color:var(--muted)}
nav a:hover{color:var(--text)}
nav a[aria-current]{color:var(--green)}
main{flex:1;padding-block:3.5rem 4rem}
h1,h2,h3{font-family:var(--display);line-height:1.2;text-wrap:balance}
h1{font-size:clamp(1.75rem,5.5vw,2.75rem);font-weight:800;letter-spacing:-.02em;margin:0 0 1rem}
h2{font-size:1.45rem;margin:2.75rem 0 .75rem}
.lead{font-size:1.25rem;color:var(--muted);margin:0 0 2rem}
time{font:.8rem var(--mono);color:var(--muted)}
.posts{list-style:none;margin:0;padding:0;display:grid;gap:1.5rem}
.posts li{position:relative;overflow:hidden;border:1px solid rgba(212,168,67,.35);border-radius:10px;background:var(--surface)}
.posts li:hover,.posts li:focus-within{border-color:var(--gold)}
.posts div{padding:1.25rem 1.5rem 1.5rem}
.posts h2{margin:.35rem 0 .5rem}
.posts h2 a{color:var(--text);text-decoration:none}
.posts h2 a::after{content:"";position:absolute;inset:0}
.posts h2 + p{margin:0;color:var(--muted)}
.thumb,.cover{display:block;width:100%;height:auto;aspect-ratio:12/5;object-fit:cover}
.cover{margin-top:1.75rem;border:1px solid rgba(212,168,67,.35);border-radius:12px}
.meta{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem 1.25rem;margin:0;font:.8rem var(--mono);color:var(--muted)}
.meta img{margin-right:-.75rem}
.back{display:inline-flex;align-items:center;gap:.5rem;min-height:44px;margin-bottom:1rem;padding:0 1.1rem;border:1px solid var(--gold);border-radius:6px;color:var(--text);font-size:.95rem;text-decoration:none}
.back:hover,.back:focus-visible{background:var(--gold);color:#120f07}
.back-end{margin-top:2.5rem}
.facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(9rem,1fr));gap:.75rem;margin:2rem 0}
.facts div{display:flex;flex-direction:column-reverse;justify-content:flex-end;padding:1rem;border:1px solid var(--line);border-radius:10px;background:var(--surface)}
.facts dt{font-size:.9rem;color:var(--muted)}
.facts dd{margin:0;font:800 1.6rem/1.3 var(--display);color:var(--gold)}
article header{margin-bottom:2rem}
article header .lead{margin:0 0 1.25rem}
li::marker{color:var(--gold)}
strong{color:#fff}
pre,code{font-family:var(--mono);font-size:.875em;background:var(--surface);border-radius:6px}
code{padding:.1em .35em}
pre{padding:1.1rem;overflow-x:auto;border:1px solid var(--line)}
pre code{padding:0;font-size:1em}
blockquote{margin:1.5rem 0;padding-left:1.25rem;border-left:3px solid var(--gold);color:var(--muted)}
img{max-width:100%;height:auto}
table{display:block;overflow-x:auto;border-collapse:collapse}
td,th{border:1px solid var(--line);padding:.5rem .75rem;text-align:left}
.cta{margin-top:3.5rem;padding:1.5rem;border:1px solid rgba(212,168,67,.35);border-radius:10px;background:var(--surface)}
.cta h2{margin:0 0 .5rem}
.button{display:inline-flex;align-items:center;min-height:44px;padding:0 1.1rem;border-radius:6px;background:var(--gold);color:#120f07;font:.75rem var(--mono);letter-spacing:.1em;text-transform:uppercase;text-decoration:none}
.video{display:flex;flex-direction:column;justify-content:center;align-items:center;gap:.75rem;width:100%;aspect-ratio:16/9;margin:1.5rem 0;padding:1rem;border:1px solid var(--gold);border-radius:10px;background:var(--surface);text-align:center;text-decoration:none;color:var(--text)}
.video b{padding:.6rem 1.1rem;border-radius:6px;background:var(--gold);color:#120f07}
.video small{color:var(--muted);font-size:.8rem;line-height:1.4}
iframe.video{padding:0}
@media(max-width:600px){.bar{position:static}main{padding-block:2rem 3rem}}
footer{border-top:1px solid var(--line);padding-block:1.5rem;font-size:.9rem;color:var(--muted)}
footer a{color:var(--muted);margin-right:1.25rem}
</style>
${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body>
<div class="bar"><div class="wrap">
<a class="brand" href="/"><img src="/logo.png" alt="" width="37" height="44"><span>NAGA <b>CODEX</b></span></a>
<nav aria-label="Primary"><a href="/">Home</a><a href="/blog" aria-current="page">Blog</a><a href="/skills">Skills</a><a href="mailto:${contactEmail}">Contact</a></nav>
</div></div>
<main class="wrap">
${main}
</main>
<footer><div class="wrap"><span>Naga Codex, Hamburg</span><span><a href="/impressum.html">Impressum</a><a href="/datenschutz.html">Datenschutz</a><a href="/blog/rss.xml">RSS</a></span></div></footer>
${main.includes('class="video"') ? VIDEO_SCRIPT : ''}
</body>
</html>
`;
}

export function buildBlog(root: string, includeDrafts = false) {
  const source = path.join(root, 'content/blog');
  const dist = path.join(root, 'dist');
  const posts = readdirSync(source)
    .filter((name) => name.endsWith('.md') && !name.startsWith('.'))
    .map((name) => parsePost(name, readFileSync(path.join(source, name), 'utf8')))
    .filter((post) => includeDrafts || !post.draft)
    .sort((a, b) => b.date.localeCompare(a.date));

  const write = (file: string, content: string) => {
    const target = path.join(dist, file);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, content);
  };

  for (const post of posts) {
    const url = `${SITE}/blog/${post.slug}`;
    write(
      `blog/${post.slug}/index.html`,
      page(
        `${post.title} | Naga Codex`,
        post.description,
        url,
        `<article>\n<header><a class="back" href="/blog"><span aria-hidden="true">←</span>Back to blog</a>\n<h1>${escape(post.title)}</h1>\n<p class="lead">${escape(post.description)}</p>\n<p class="meta"><img src="/logo.png" alt="" width="24" height="28"><span>Naga Codex</span><time datetime="${post.date}">${formatDate(post.date)}</time><span>${readingTime(post.body)}</span></p>\n${coverImage(post, 'cover')}</header>\n${marked.parse(embedVideos(post.body), { async: false })}<a class="back back-end" href="/blog"><span aria-hidden="true">←</span>Back to blog</a></article>\n<aside class="cta"><h2>Want AI working in your business?</h2><p>Tell us what you want to build, or what your agents can access and what worries you.</p><a class="button" href="mailto:${contactEmail}">Email Naga Codex</a></aside>`,
        'article',
        {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
          keywords: post.keywords.join(', '),
          ...(post.cover ? { image: `${SITE}${post.cover}` } : {}),
          description: post.description,
          datePublished: post.date,
          mainEntityOfPage: url,
          author: { '@type': 'Organization', name: 'Naga Codex', url: SITE },
        },
      ),
    );
  }

  const list = posts.length
    ? `<ul class="posts">${posts
        .map(
          (post) =>
            `<li>${coverImage(post, 'thumb')}<div><p class="meta"><time datetime="${post.date}">${formatDate(post.date)}</time><span>${readingTime(post.body)}</span></p><h2><a href="/blog/${post.slug}">${escape(post.title)}</a></h2><p>${escape(post.description)}</p></div></li>`,
        )
        .join('\n')}</ul>`
    : '<p>First posts coming soon.</p>';
  const intro = 'Practical notes on AI, AI agents and cyber security.';
  write('blog/index.html', page('Blog | Naga Codex', intro, `${SITE}/blog`, `<h1>Blog</h1>\n<p class="lead">${intro}</p>\n${list}`));

  write(
    'blog/rss.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>Naga Codex Blog</title><link>${SITE}/blog</link><description>${intro}</description>
${posts
  .map(
    (post) =>
      `<item><title>${escape(post.title)}</title><link>${SITE}/blog/${post.slug}</link><guid>${SITE}/blog/${post.slug}</guid><pubDate>${new Date(`${post.date}T00:00:00Z`).toUTCString()}</pubDate><description>${escape(post.description)}</description></item>`,
  )
  .join('\n')}
</channel></rss>
`,
  );

  // Only unknown /blog URLs reach this: every other path is rewritten to the app (vercel.json).
  write(
    '404.html',
    page('Post not found | Naga Codex', intro, `${SITE}/blog`, '<h1>Post not found</h1>\n<p class="lead">This post does not exist or is not published yet.</p>\n<a class="button" href="/blog">See all posts</a>'),
  );

  const sitemap = path.join(dist, 'sitemap.xml');
  if (existsSync(sitemap)) {
    const entries = [
      `  <url><loc>${SITE}/blog</loc></url>`,
      ...posts.map((post) => `  <url><loc>${SITE}/blog/${post.slug}</loc><lastmod>${post.date}</lastmod></url>`),
    ].join('\n');
    writeFileSync(sitemap, readFileSync(sitemap, 'utf8').replace('</urlset>', `${entries}\n</urlset>`));
  }
  return posts.length;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = path.resolve(path.dirname(process.argv[1]), '..');
  console.log(`blog: ${buildBlog(root, process.env.BLOG_DRAFTS === '1')} post(s)`);
}
