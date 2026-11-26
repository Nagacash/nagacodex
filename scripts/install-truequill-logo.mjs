#!/usr/bin/env node
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const srcPng = join(
  '/Volumes/MPC_CODE 1/coding/nagacodex/.tmp-assets/truequill-logo.png',
);
const bytes = readFileSync(srcPng);
const targets = [
  join(root, 'src/assets/images/truequill-logo.png'),
  join(root, 'public/truequill-logo.png'),
];
for (const t of targets) {
  mkdirSync(dirname(t), { recursive: true });
  writeFileSync(t, bytes);
  console.log('wrote', t, bytes.length);
}
