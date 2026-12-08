// Builds the static blog into dist/blog from content/blog/*.md.
// Preview drafts locally with: BLOG_DRAFTS=1 npm run build
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';

const SITE = 'https://www.nagacodex.cloud';
const FONTS =
  'https://fonts.googleapis.com/css2?family=Outfit:wght@400;600&family=JetBrains+Mono&family=Syne:wght@700;800&display=swap';

export type Post = { slug: string; title: string; description: string; date: string; draft: boolean; body: string };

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
  for (const key of ['title', 'description', 'date']) {
    if (!meta[key]) throw new Error(`${file}: missing "${key}"`);
  }
  const { title, description, date } = meta;
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    throw new Error(`${file}: "date" must be a real date as YYYY-MM-DD`);
  }
  return { slug, title, description, date, draft: meta.draft === 'true', body: match[2] };
}

const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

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
body{margin:0;background:#070D1A;color:#E8EDF5;font:18px/1.7 Outfit,system-ui,sans-serif;overflow-wrap:break-word}
header,main,footer{max-width:44rem;margin:0 auto;padding:1.5rem}
a{color:#00FF88}
h1,h2,h3{font-family:Syne,sans-serif;line-height:1.25}
pre,code{font-family:"JetBrains Mono",monospace;font-size:.9em;background:#0F1929}
pre{padding:1rem;overflow-x:auto}
img{max-width:100%;height:auto}
table{display:block;overflow-x:auto}
header,footer{display:flex;gap:1.5rem;flex-wrap:wrap}
time,footer{color:#8B9BB4;font-size:.9rem}
ul.posts{list-style:none;padding:0}
</style>
${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body>
<header><a href="/">Naga Codex</a><a href="/blog">Blog</a></header>
<main>
${main}
</main>
<footer><a href="/impressum.html">Impressum</a><a href="/datenschutz.html">Datenschutz</a><a href="/blog/rss.xml">RSS</a></footer>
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
        `<article>\n<h1>${escape(post.title)}</h1>\n<time datetime="${post.date}">${post.date}</time>\n${marked.parse(post.body, { async: false })}</article>`,
        'article',
        {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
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
            `<li><h2><a href="/blog/${post.slug}">${escape(post.title)}</a></h2><time datetime="${post.date}">${post.date}</time><p>${escape(post.description)}</p></li>`,
        )
        .join('\n')}</ul>`
    : '<p>First posts coming soon.</p>';
  const intro = 'Practical notes on AI, AI agents and cyber security.';
  write('blog/index.html', page('Blog | Naga Codex', intro, `${SITE}/blog`, `<h1>Blog</h1>\n<p>${intro}</p>\n${list}`));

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
