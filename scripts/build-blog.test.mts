import assert from 'node:assert/strict';
import { test } from 'node:test';
import { embedVideos, parsePost } from './build-blog.mts';

const post = (meta: string) => `---\n${meta}\n---\nBody`;
const valid = 'title: "A: B"\ndescription: About body\ndate: 2026-12-08\nkeywords: b, other';

test('reads frontmatter and draft flag', () => {
  const result = parsePost('a-post.md', post(`${valid}\ndraft: true`));
  assert.equal(result.title, 'A: B');
  assert.equal(result.draft, true);
});

test('rejects missing fields, bad dates and bad file names', () => {
  assert.throws(() => parsePost('a.md', post('title: T\ndate: 2026-12-08')), /description/);
  assert.throws(() => parsePost('a.md', post('title: T\ndescription: D\ndate: 2026-02-30\nkeywords: b')), /date/);
  assert.throws(() => parsePost('a.md', post(valid.replace('keywords: b, other', 'keywords: zebra'))), /zebra/);
  assert.throws(() => parsePost('A Post.md', post(valid)), /file name/);
});

test('turns a youtube line into a click-to-load link', () => {
  const html = embedVideos('::youtube KXhF8cRbMhw A "quoted" title');
  assert.match(html, /data-id="KXhF8cRbMhw"/);
  assert.match(html, /&quot;quoted&quot;/);
  assert.doesNotMatch(html, /<iframe/);
});
