import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  clearSessionCookie,
  createSessionToken,
  getSessionFromRequest,
  readJsonBody,
  requireSession,
  sendJson,
  setSessionCookie,
  verifyAdminPassword,
} from './auth.js';
import { handlePublish, type PublishBodyInput } from './publish.js';
import { listPlatformEnvStatus } from './platforms.js';

function unauthorized(res: ServerResponse): void {
  sendJson(res, 401, { error: 'Unauthorized' });
}

export async function authLoginHandler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  try {
    const body = await readJsonBody<{ password?: string }>(req);
    if (!body.password || !verifyAdminPassword(body.password)) {
      sendJson(res, 401, { error: 'Invalid password' });
      return;
    }
    setSessionCookie(res, createSessionToken());
    sendJson(res, 200, { ok: true });
  } catch (e) {
    console.error(e);
    sendJson(res, 500, { error: 'Login failed' });
  }
}

export function authLogoutHandler(_req: IncomingMessage, res: ServerResponse): void {
  clearSessionCookie(res);
  sendJson(res, 200, { ok: true });
}

export function authMeHandler(req: IncomingMessage, res: ServerResponse): void {
  const session = getSessionFromRequest(req);
  if (!session) {
    sendJson(res, 401, { authenticated: false });
    return;
  }
  sendJson(res, 200, { authenticated: true, sub: session.sub, exp: session.exp });
}

export function socialConfigHandler(req: IncomingMessage, res: ServerResponse): void {
  try {
    requireSession(req);
    sendJson(res, 200, { platforms: listPlatformEnvStatus() });
  } catch {
    unauthorized(res);
  }
}

export async function socialPublishHandler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  try {
    requireSession(req);
    const body = await readJsonBody<PublishBodyInput>(req);
    const result = await handlePublish(body);
    sendJson(res, result.status, result.body);
  } catch (e) {
    if ((e as { statusCode?: number }).statusCode === 401) {
      unauthorized(res);
      return;
    }
    console.error(e);
    const message = e instanceof Error ? e.message : 'Publish failed';
    sendJson(res, 500, { error: message });
  }
}
