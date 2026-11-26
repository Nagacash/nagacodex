/** Free direct platforms supported for private posting (no X). */
export const FREE_PLATFORMS = [
  'bluesky',
  'linkedin',
  'threads',
  'instagram',
  'tiktok',
  'youtube',
] as const;

export type FreePlatform = (typeof FREE_PLATFORMS)[number];

export function isFreePlatform(value: string): value is FreePlatform {
  return (FREE_PLATFORMS as readonly string[]).includes(value);
}

export interface PlatformEnvStatus {
  id: FreePlatform;
  configured: boolean;
  defaultAccountId: string | null;
}

function env(name: string): string | undefined {
  const v = process.env[name]?.trim();
  return v || undefined;
}

export function blueskyEnvConfigured(): boolean {
  return Boolean(env('BLUESKY_HANDLE') && env('BLUESKY_APP_PASSWORD'));
}

export function linkedinEnvConfigured(): boolean {
  return Boolean(env('LINKEDIN_ACCESS_TOKEN') && env('LINKEDIN_AUTHOR_ID'));
}

export function threadsEnvConfigured(): boolean {
  return Boolean(env('THREADS_ACCESS_TOKEN') && env('THREADS_USER_ID'));
}

export function instagramEnvConfigured(): boolean {
  return Boolean(env('INSTAGRAM_ACCESS_TOKEN') && env('INSTAGRAM_ACCOUNT_ID'));
}

export function tiktokEnvConfigured(): boolean {
  return Boolean(env('TIKTOK_ACCESS_TOKEN') && env('TIKTOK_OPEN_ID'));
}

export function youtubeEnvConfigured(): boolean {
  return Boolean(env('YOUTUBE_ACCESS_TOKEN') && env('YOUTUBE_CHANNEL_ID'));
}

export function listPlatformEnvStatus(): PlatformEnvStatus[] {
  return [
    {
      id: 'bluesky',
      configured: blueskyEnvConfigured(),
      defaultAccountId: env('BLUESKY_HANDLE') ?? null,
    },
    {
      id: 'linkedin',
      configured: linkedinEnvConfigured(),
      defaultAccountId: env('LINKEDIN_AUTHOR_ID') ?? null,
    },
    {
      id: 'threads',
      configured: threadsEnvConfigured(),
      defaultAccountId: env('THREADS_USER_ID') ?? null,
    },
    {
      id: 'instagram',
      configured: instagramEnvConfigured(),
      defaultAccountId: env('INSTAGRAM_ACCOUNT_ID') ?? null,
    },
    {
      id: 'tiktok',
      configured: tiktokEnvConfigured(),
      defaultAccountId: env('TIKTOK_OPEN_ID') ?? null,
    },
    {
      id: 'youtube',
      configured: youtubeEnvConfigured(),
      defaultAccountId: env('YOUTUBE_CHANNEL_ID') ?? null,
    },
  ];
}

export function assertPlatformConfigured(platform: FreePlatform): void {
  const row = listPlatformEnvStatus().find((p) => p.id === platform);
  if (!row?.configured) {
    throw new Error(
      `Platform "${platform}" is not configured. Set the required env vars documented in .env.example.`,
    );
  }
}
