import { createSocial, type SocialAdapter, type SocialClient } from '@opencoredev/social-sdk';
import { bluesky, type BlueskyAuthorization } from '@opencoredev/social-sdk/bluesky';
import { linkedin } from '@opencoredev/social-sdk/linkedin';
import { threads } from '@opencoredev/social-sdk/threads';
import { instagram } from '@opencoredev/social-sdk/instagram';
import { tiktok } from '@opencoredev/social-sdk/tiktok';
import { youtube } from '@opencoredev/social-sdk/youtube';
import {
  assertPlatformConfigured,
  blueskyEnvConfigured,
  instagramEnvConfigured,
  linkedinEnvConfigured,
  threadsEnvConfigured,
  tiktokEnvConfigured,
  youtubeEnvConfigured,
  type FreePlatform,
} from './platforms.js';
import { socialIdempotencyStore } from './idempotency.js';

const DEFAULT_BSKY_SERVICE = 'https://bsky.social';

let blueskyAuthPromise: Promise<BlueskyAuthorization> | undefined;

function env(name: string): string {
  const v = process.env[name]?.trim();
  if (!v) {
    throw new Error(`Missing required env var ${name}.`);
  }
  return v;
}

function optionalEnv(name: string): string | undefined {
  const v = process.env[name]?.trim();
  return v || undefined;
}

async function resolveBlueskyAuth(): Promise<BlueskyAuthorization> {
  const handle = env('BLUESKY_HANDLE');
  const password = env('BLUESKY_APP_PASSWORD');
  const service = optionalEnv('BLUESKY_SERVICE') ?? DEFAULT_BSKY_SERVICE;
  const res = await fetch(new URL('/xrpc/com.atproto.server.createSession', service), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: handle, password }),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`Bluesky session failed (${res.status}): ${detail.slice(0, 200)}`);
  }
  const session = (await res.json()) as {
    did: string;
    handle?: string;
    accessJwt: string;
  };
  return {
    service,
    did: session.did,
    handle: session.handle ?? handle,
    accessJwt: session.accessJwt,
  };
}

async function getBlueskyAuth(): Promise<BlueskyAuthorization> {
  if (!blueskyAuthPromise) {
    blueskyAuthPromise = resolveBlueskyAuth();
  }
  return blueskyAuthPromise;
}

export function linkedInAuthorUrn(raw: string): `urn:li:person:${string}` | `urn:li:organization:${string}` {
  if (raw.startsWith('urn:li:')) {
    return raw as `urn:li:person:${string}` | `urn:li:organization:${string}`;
  }
  return `urn:li:person:${raw}` as `urn:li:person:${string}`;
}

function tiktokMediaOrigins(): readonly string[] {
  const fromEnv = optionalEnv('SOCIAL_MEDIA_ORIGINS');
  if (fromEnv) {
    return fromEnv.split(',').map((s) => s.trim()).filter(Boolean);
  }
  const appUrl = optionalEnv('APP_URL') ?? optionalEnv('VERCEL_URL');
  if (appUrl) {
    const origin = appUrl.startsWith('http') ? appUrl : `https://${appUrl}`;
    try {
      return [new URL(origin).origin];
    } catch {
      /* fall through */
    }
  }
  return ['https://nagacodex.cloud'];
}

async function buildSocialClient(platforms: readonly FreePlatform[]): Promise<SocialClient> {
  const backends: Record<string, SocialAdapter<unknown>> = {};
  const want = (p: FreePlatform) => platforms.includes(p);

  if (want('bluesky') && blueskyEnvConfigured()) {
    const auth = await getBlueskyAuth();
    backends.bluesky = bluesky({ auth });
  }
  if (want('linkedin') && linkedinEnvConfigured()) {
    backends.linkedin = linkedin({
      auth: {
        accessToken: env('LINKEDIN_ACCESS_TOKEN'),
        author: linkedInAuthorUrn(env('LINKEDIN_AUTHOR_ID')),
      },
      apiVersion: optionalEnv('LINKEDIN_API_VERSION') ?? '202602',
    });
  }
  if (want('threads') && threadsEnvConfigured()) {
    backends.threads = threads({
      auth: {
        userId: env('THREADS_USER_ID'),
        accessToken: env('THREADS_ACCESS_TOKEN'),
      },
    });
  }
  if (want('instagram') && instagramEnvConfigured()) {
    backends.instagram = instagram({
      auth: {
        accessToken: env('INSTAGRAM_ACCESS_TOKEN'),
        accountId: env('INSTAGRAM_ACCOUNT_ID'),
      },
    });
  }
  if (want('tiktok') && tiktokEnvConfigured()) {
    backends.tiktok = tiktok({
      auth: {
        accessToken: env('TIKTOK_ACCESS_TOKEN'),
        openId: env('TIKTOK_OPEN_ID'),
      },
      verifiedMediaOrigins: tiktokMediaOrigins(),
    });
  }
  if (want('youtube') && youtubeEnvConfigured()) {
    backends.youtube = youtube({
      auth: {
        accessToken: env('YOUTUBE_ACCESS_TOKEN'),
        channelId: env('YOUTUBE_CHANNEL_ID'),
      },
    });
  }

  if (Object.keys(backends).length === 0) {
    throw new Error('No social platforms configured. Set at least one platform block in .env.');
  }

  return createSocial({
    backends,
    idempotencyStore: socialIdempotencyStore,
  });
}

/** Builds adapters only for platforms in this publish request (unchecked platforms are skipped). */
export async function getSocialClient(platforms: readonly FreePlatform[]): Promise<SocialClient> {
  if (!platforms.length) {
    throw new Error('At least one platform is required to build the social client.');
  }
  return buildSocialClient(platforms);
}

export async function defaultAccountId(platform: FreePlatform): Promise<string> {
  assertPlatformConfigured(platform);
  switch (platform) {
    case 'bluesky': {
      const auth = await getBlueskyAuth();
      return auth.did;
    }
    case 'linkedin':
      return linkedInAuthorUrn(env('LINKEDIN_AUTHOR_ID'));
    case 'threads':
      return env('THREADS_USER_ID');
    case 'instagram':
      return env('INSTAGRAM_ACCOUNT_ID');
    case 'tiktok':
      return env('TIKTOK_OPEN_ID');
    case 'youtube':
      return env('YOUTUBE_CHANNEL_ID');
    default:
      throw new Error(`Unknown platform: ${platform satisfies never}`);
  }
}

export function resetSocialClientForTests(): void {
  blueskyAuthPromise = undefined;
}
