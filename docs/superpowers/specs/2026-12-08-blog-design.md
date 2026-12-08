# Blog at /blog

## Intent
Publish posts on AI, AI agents and cyber security so nagacodex.cloud ranks higher on Google. Free to run.

## Goals
- Blog list at `/blog`, one page per post at `/blog/<slug>`.
- Publishing = add one Markdown file and push.
- Pages are complete HTML without JavaScript.

## Non-goals
Comments, newsletter, CMS or web editor, tag pages, search.

## Anti-goals
Mass-generated thin posts. Slowing down or changing the existing site.

## Approaches
- **A. `/blog` in this repo, static HTML at build (chosen):** one project, helps the main domain; needs a small build script.
- B. Separate blog on `blog.nagacodex.cloud`: ready-made features; two projects, weaker SEO link.
- C. Blogger on a subdomain: no code; little design control.

## Design
- Posts live in `content/blog/<slug>.md` with frontmatter: `title`, `description`, `date`, optional `draft`.
- `scripts/build-blog.mts` runs after `vite build` and writes `dist/blog/index.html`, `dist/blog/<slug>/index.html`, `dist/blog/rss.xml`, and adds blog URLs to `dist/sitemap.xml`.
- One new dev dependency, `marked`, for Markdown.
- Each page has title, description, canonical URL, Open Graph tags and Article JSON-LD.
- Look: dark background, green accent and fonts from the main site; header links home; footer links Impressum and Datenschutz.
- No analytics, cookies or client JavaScript on blog pages.
- A "Blog" link in the main site's navigation.
- A missing or invalid `title`, `description`, `date` or `keywords` fails the build. The first keyword must appear in the title, description and text.

## SEO fix included
`nagacodex.cloud` redirects to `www.nagacodex.cloud`, but canonical tags, `og:url`, the sitemap and `robots.txt` name the address without `www`. Change them to `https://www.nagacodex.cloud`.

## My calls (correct if wrong)
- Posts are in English, like the main page.
- One first post ships as a draft for you to edit: "Securing AI agents against prompt injection".

## Left to you
- Add the site in Google Search Console and submit the sitemap.
- Check the hosting plan: Vercel Hobby does not allow commercial use.
