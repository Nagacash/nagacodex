import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parsePost } from './build-blog.mts';

const post = (meta: string) => `---\n${meta}\n---\nBody`;
const valid = 'title: "A: B"\ndescription: D\ndate: 2026-12-08';

test('reads frontmatter and draft flag', () => {
  const result = parsePost('a-post.md', post(`${valid}\ndraft: true`));
  assert.equal(result.title, 'A: B');
  assert.equal(result.draft, true);
});

test('rejects missing fields, bad dates and bad file names', () => {
  assert.throws(() => parsePost('a.md', post('title: T\ndate: 2026-12-08')), /description/);
  assert.throws(() => parsePost('a.md', post('title: T\ndescription: D\ndate: 2026-02-30')), /date/);
  assert.throws(() => parsePost('A Post.md', post(valid)), /file name/);
});
