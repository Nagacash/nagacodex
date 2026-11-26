import { MemoryIdempotencyStore } from '@opencoredev/social-sdk/testing';

/** In-process idempotency for dev and single-invocation serverless. */
export const socialIdempotencyStore = new MemoryIdempotencyStore();
