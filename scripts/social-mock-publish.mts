import { createSocial, connectedAccountRef } from '@opencoredev/social-sdk';
import { mockBackend, MemoryIdempotencyStore } from '@opencoredev/social-sdk/testing';

const social = createSocial({
  backend: mockBackend({ scenario: 'immediate-text-success' }),
  idempotencyStore: new MemoryIdempotencyStore(),
});

const account = connectedAccountRef({
  backend: 'default',
  platform: 'bluesky',
  accountId: 'mock-account-1',
});

const result = await social.posts.publish({
  targets: [{ account }],
  content: { text: 'Hello from Social SDK' },
  idempotencyKey: 'quickstart-1',
});

const first = result.outcomes[0];
console.log('status:', result.status);
console.log('outcome state:', first?.state);

const ok =
  result.status === 'complete' &&
  first?.state === 'published';

if (!ok) {
  console.error('Mock publish failed acceptance check.');
  process.exit(1);
}

console.log('Mock publish OK.');
