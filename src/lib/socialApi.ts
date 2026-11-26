export const FREE_PLATFORMS = [
  'bluesky',
  'linkedin',
  'threads',
  'instagram',
  'tiktok',
  'youtube',
] as const;

export type FreePlatform = (typeof FREE_PLATFORMS)[number];

export interface PlatformConfigRow {
  id: FreePlatform;
  configured: boolean;
  defaultAccountId: string | null;
}

export interface PublishTargetResult {
  platform: FreePlatform;
  accountId: string;
  state: string;
  status: string;
  postId?: string;
  url?: string;
  code?: string;
  message?: string;
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });
  const data = (await res.json().catch(() => ({}))) as T & {
    error?: string;
    issues?: { message?: string }[];
  };
  if (!res.ok) {
    const payload = data as { error?: string; issues?: { message?: string }[] };
    let message = payload.error ?? `Request failed (${res.status})`;
    if (payload.issues?.length && !payload.error?.includes(payload.issues[0]?.message ?? '')) {
      const detail = payload.issues.map((i) => i.message).filter(Boolean).join(' ');
      if (detail) message = `${message}: ${detail}`;
    }
    throw new Error(message);
  }
  return data;
}

export async function fetchSocialSession(): Promise<{ authenticated: boolean }> {
  const res = await fetch('/api/auth/me', { credentials: 'include' });
  if (res.status === 401) return { authenticated: false };
  if (!res.ok) throw new Error('Session check failed');
  return res.json() as Promise<{ authenticated: boolean }>;
}

export async function loginSocial(password: string): Promise<void> {
  await apiFetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
}

export async function logoutSocial(): Promise<void> {
  await apiFetch('/api/auth/logout', { method: 'POST' });
}

export async function fetchSocialConfig(): Promise<{ platforms: PlatformConfigRow[] }> {
  return apiFetch('/api/social/config');
}

export async function publishSocial(body: {
  text: string;
  targets: { platform: FreePlatform; options?: Record<string, unknown> }[];
  media?: { kind: 'image' | 'video' | 'document'; mimeType: string; filename?: string; base64: string }[];
}): Promise<{
  status: string;
  outcomes: PublishTargetResult[];
}> {
  return apiFetch('/api/social/publish', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}
