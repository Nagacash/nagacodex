import {
  connectedAccountRef,
  type ConnectedAccountRef,
  type DeliveryOutcome,
  type MediaAttachment,
  type PublishRequest,
  type SocialClient,
} from '@opencoredev/social-sdk';
import { assertPlatformConfigured, isFreePlatform, type FreePlatform } from './platforms.js';
import { defaultAccountId, getSocialClient } from './social.js';
import { newIdempotencyKey } from './auth.js';
import { formatLinkedInCommentary } from './linkedInText.js';
import { waitLinkedInImageReady, waitLinkedInVideoReady } from './linkedInMediaWait.js';

const LINKEDIN_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/gif']);

export interface PublishTargetInput {
  platform: string;
  accountId?: string;
  options?: Record<string, unknown>;
}

export interface PublishBodyInput {
  text?: string;
  media?: PublishMediaInput[];
  targets: PublishTargetInput[];
  idempotencyKey?: string;
  tenantId?: string;
  principalId?: string;
}

export interface PublishMediaInput {
  kind: 'image' | 'video' | 'document';
  mimeType: string;
  filename?: string;
  base64: string;
  altText?: string;
}

export interface OutcomeSummary {
  platform: FreePlatform;
  accountId: string;
  state: string;
  status: 'published' | 'scheduled' | 'processing' | 'accepted' | 'failed' | 'needs review' | 'not-submitted' | 'cancelled';
  postId?: string;
  url?: string;
  delivery?: unknown;
  job?: unknown;
  code?: string;
  message?: string;
  retryDisposition?: unknown;
  issues?: unknown;
}

function formatPreparationIssues(issues: ReadonlyArray<{ message?: string }>): string {
  const messages = issues.map((i) => i.message?.trim()).filter(Boolean);
  return messages.length ? messages.join(' ') : 'Validation failed';
}

async function uploadBlobMedia(
  social: SocialClient,
  media: MediaAttachment[] | undefined,
  account: ConnectedAccountRef,
  authorization: { tenantId: string; principalId: string },
): Promise<MediaAttachment[] | undefined> {
  if (!media?.length) return undefined;
  const resolved: MediaAttachment[] = [];
  for (const item of media) {
    if (item.source.kind === 'media-ref') {
      resolved.push(item);
      continue;
    }
    if (item.source.kind !== 'blob' && item.source.kind !== 'stream') {
      throw new Error('Unsupported media source for upload.');
    }
    const ref = await social.media.upload(item, account, { authorization });
    if (account.platform === 'linkedin') {
      if (item.kind === 'image') {
        await waitLinkedInImageReady(ref.mediaId);
      } else if (item.kind === 'video') {
        await waitLinkedInVideoReady(ref.mediaId);
      }
    }
    resolved.push({
      ...item,
      source: { kind: 'media-ref', ref },
    });
  }
  return resolved;
}

function assertLinkedInMediaTypes(media: MediaAttachment[] | undefined): void {
  if (!media?.length) return;
  for (const item of media) {
    if (item.kind === 'image' && item.mimeType && !LINKEDIN_IMAGE_MIMES.has(item.mimeType)) {
      throw new Error(
        'LinkedIn images must be JPEG, PNG, or GIF (WebP/HEIC are not supported). Re-export or pick another file.',
      );
    }
  }
}

function mediaFromInput(items: PublishMediaInput[] | undefined): MediaAttachment[] | undefined {
  if (!items?.length) return undefined;
  return items.map((item) => {
    const bytes = Buffer.from(item.base64, 'base64');
    const blob = new Blob([bytes], { type: item.mimeType });
    const fingerprint = `${item.filename ?? item.kind}-${bytes.byteLength}-${item.mimeType}`;
    return {
      kind: item.kind,
      mimeType: item.mimeType,
      filename: item.filename,
      byteSize: bytes.byteLength,
      altText: item.altText,
      source: {
        kind: 'blob' as const,
        blob,
        fingerprint,
      },
    };
  });
}

function mapOutcome(platform: FreePlatform, accountId: string, outcome: DeliveryOutcome): OutcomeSummary {
  const base = {
    platform,
    accountId,
    state: outcome.state,
  };
  switch (outcome.state) {
    case 'published':
      return {
        ...base,
        status: 'published',
        postId: outcome.post.postId,
        url: outcome.url,
      };
    case 'scheduled':
      return {
        ...base,
        status: 'scheduled',
        job: outcome.job,
        delivery: outcome.delivery,
      };
    case 'processing':
      return {
        ...base,
        status: 'processing',
        delivery: outcome.delivery,
      };
    case 'accepted':
      return {
        ...base,
        status: 'accepted',
        delivery: outcome.delivery,
      };
    case 'failed':
      return {
        ...base,
        status: 'failed',
        code: outcome.code,
        message: outcome.message,
        retryDisposition: outcome.retryDisposition,
      };
    case 'unknown':
      return {
        ...base,
        status: 'needs review',
        message: outcome.diagnostic ?? outcome.reason,
      };
    case 'not-submitted':
      return {
        ...base,
        status: 'not-submitted',
        message: outcome.reason,
        issues: outcome.issues,
      };
    case 'cancelled':
      return {
        ...base,
        status: 'cancelled',
        message: outcome.reason,
      };
    default:
      return {
        ...base,
        status: 'needs review',
        message: 'Unmapped outcome state',
      };
  }
}

export async function handlePublish(body: PublishBodyInput) {
  if (!body.targets?.length) {
    return { status: 400 as const, body: { error: 'At least one target is required.' } };
  }

  const targets: PublishRequest['targets'][number][] = [];
  for (const t of body.targets) {
    if (!isFreePlatform(t.platform)) {
      return {
        status: 400 as const,
        body: { error: `Unsupported platform: ${t.platform}` },
      };
    }
    assertPlatformConfigured(t.platform);
    const accountId = t.accountId?.trim() || (await defaultAccountId(t.platform));
    targets.push({
      account: connectedAccountRef({
        backend: t.platform,
        platform: t.platform,
        accountId,
      }),
      options: t.options as PublishRequest['targets'][number]['options'],
    });
  }

  const tenantId = body.tenantId?.trim() || process.env.SOCIAL_TENANT_ID?.trim() || 'nagacodex';
  const principalId = body.principalId?.trim() || process.env.SOCIAL_PRINCIPAL_ID?.trim() || 'admin';
  const authorization = { tenantId, principalId };

  const platformsForClient = [...new Set(targets.map((t) => t.account.platform as FreePlatform))];
  const rawMedia = mediaFromInput(body.media);

  if (platformsForClient.includes('youtube') && platformsForClient.length > 1) {
    return {
      status: 400 as const,
      body: { error: 'YouTube clip uploads must be published alone — uncheck other platforms for this post.' },
    };
  }
  if (platformsForClient.includes('youtube')) {
    if (!rawMedia?.length || rawMedia[0]?.kind !== 'video') {
      return {
        status: 400 as const,
        body: { error: 'YouTube requires exactly one video clip attached.' },
      };
    }
  }
  if (rawMedia?.length && platformsForClient.length > 1) {
    return {
      status: 400 as const,
      body: { error: 'Media attachments require publishing to one platform at a time.' },
    };
  }

  const social = await getSocialClient(platformsForClient);

  let media = rawMedia;
  const needsPlatformUpload =
    media?.some((item) => item.source.kind === 'blob' || item.source.kind === 'stream') &&
    !platformsForClient.includes('youtube');

  if (needsPlatformUpload) {
    try {
      if (platformsForClient.includes('linkedin')) {
        assertLinkedInMediaTypes(media);
      }
      media = await uploadBlobMedia(social, media, targets[0]!.account, authorization);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Media upload failed';
      return { status: 400 as const, body: { error: message } };
    }
  }

  let text = body.text?.trim() || undefined;
  if (text && platformsForClient.includes('linkedin')) {
    text = formatLinkedInCommentary(text);
  }

  const request: PublishRequest = {
    targets,
    content: {
      text,
      media,
    },
    idempotencyKey: body.idempotencyKey?.trim() || newIdempotencyKey(),
  };

  const preparation = social.posts.prepare(request);
  if (!preparation.ok) {
    return {
      status: 400 as const,
      body: {
        error: formatPreparationIssues(preparation.issues),
        issues: preparation.issues,
      },
    };
  }

  const result = await social.posts.publish(request, {
    authorization,
  });

  const outcomes: OutcomeSummary[] = result.outcomes.map((o, i) => {
    const target = targets[i];
    const platform = target.account.platform as FreePlatform;
    return mapOutcome(platform, target.account.accountId, o);
  });

  return {
    status: 200 as const,
    body: {
      status: result.status,
      publicationId: result.publication.publicationId,
      idempotencyKey: request.idempotencyKey,
      outcomes,
    },
  };
}
