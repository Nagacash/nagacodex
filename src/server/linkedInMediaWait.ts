const DEFAULT_API_VERSION = '202602';

function linkedInHeaders(accessToken: string, apiVersion: string): Record<string, string> {
  return {
    Authorization: `Bearer ${accessToken}`,
    'Linkedin-Version': apiVersion,
    'X-Restli-Protocol-Version': '2.0.0',
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function pollLinkedInAssetStatus(
  kind: 'images' | 'videos',
  mediaId: string,
  accessToken: string,
  apiVersion: string,
  maxWaitMs: number,
  intervalMs: number,
): Promise<void> {
  const deadline = Date.now() + maxWaitMs;
  let lastStatus = 'unknown';

  while (Date.now() < deadline) {
    const res = await fetch(`https://api.linkedin.com/rest/${kind}/${encodeURIComponent(mediaId)}`, {
      headers: linkedInHeaders(accessToken, apiVersion),
    });
    const body = (await res.json().catch(() => ({}))) as { status?: string; message?: string };
    if (!res.ok) {
      throw new Error(
        `LinkedIn ${kind} status check failed (${res.status}): ${String(body.message ?? 'upstream error').slice(0, 120)}`,
      );
    }
    lastStatus = body.status ?? lastStatus;
    if (lastStatus === 'AVAILABLE') return;
    if (lastStatus === 'PROCESSING_FAILED') {
      throw new Error(`LinkedIn ${kind.slice(0, -1)} processing failed on LinkedIn's side. Try a different file.`);
    }
    await sleep(intervalMs);
  }

  throw new Error(
    `LinkedIn ${kind.slice(0, -1)} is still "${lastStatus}" — wait a few seconds and publish again with a new idempotency key.`,
  );
}

export async function waitLinkedInImageReady(mediaId: string): Promise<void> {
  const accessToken = process.env.LINKEDIN_ACCESS_TOKEN?.trim();
  if (!accessToken) throw new Error('LINKEDIN_ACCESS_TOKEN is not configured.');
  const apiVersion = process.env.LINKEDIN_API_VERSION?.trim() || DEFAULT_API_VERSION;
  await pollLinkedInAssetStatus('images', mediaId, accessToken, apiVersion, 60_000, 2_000);
}

export async function waitLinkedInVideoReady(mediaId: string): Promise<void> {
  const accessToken = process.env.LINKEDIN_ACCESS_TOKEN?.trim();
  if (!accessToken) throw new Error('LINKEDIN_ACCESS_TOKEN is not configured.');
  const apiVersion = process.env.LINKEDIN_API_VERSION?.trim() || DEFAULT_API_VERSION;
  await pollLinkedInAssetStatus('videos', mediaId, accessToken, apiVersion, 180_000, 5_000);
}
