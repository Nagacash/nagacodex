/**
 * LinkedIn token setup (local dev only)
 *
 * 1. LinkedIn Developer Console → your Nagacodex app → Auth → OAuth 2.0
 *    → Authorized redirect URLs: add exactly (character-for-character):
 *      http://localhost:3000/callback
 *    If you use LINKEDIN_OAUTH_PORT or LINKEDIN_REDIRECT_URI with another port,
 *    register that redirect URL instead.
 *
 * 2. Scopes on the app: openid, profile, email, w_member_social
 *
 * 3. In project-root `.env` (never commit):
 *      LINKEDIN_CLIENT_ID=...
 *      LINKEDIN_CLIENT_SECRET=...
 *
 * 4. Stop `npm run dev` if it is using port 3000, then:
 *      npm run social:linkedin:auth
 *    Open http://localhost:3000/login (or your LINKEDIN_OAUTH_PORT), click Allow.
 *
 * 5. Copy `access_token` from the callback page into `.env` as LINKEDIN_ACCESS_TOKEN.
 *
 * 6. Resolve author URN (social.ts accepts `urn:li:person:…` or bare person id):
 *      curl -s -H "Authorization: Bearer <ACCESS_TOKEN>" https://api.linkedin.com/v2/userinfo
 *    Set LINKEDIN_AUTHOR_ID="urn:li:person:<sub>" (use the `sub` field from userinfo).
 *
 * Do not put LINKEDIN_CLIENT_SECRET on Vercel for this flow; production OAuth is out of scope.
 */

import 'dotenv/config';
import { randomBytes } from 'node:crypto';
import express from 'express';

const LINKEDIN_AUTHORIZE = 'https://www.linkedin.com/oauth/v2/authorization';
const LINKEDIN_ACCESS_TOKEN = 'https://www.linkedin.com/oauth/v2/accessToken';
const SCOPES = ['openid', 'profile', 'email', 'w_member_social'];

function trimEnv(name: string): string | undefined {
  const v = process.env[name]?.trim();
  return v || undefined;
}

function requireEnv(name: string): string {
  const v = trimEnv(name);
  if (!v) {
    throw new Error(`Missing ${name}. Add it to project-root .env (see scripts/linkedin-auth.mts header).`);
  }
  return v;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function page(title: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
  <style>
    body { font-family: ui-sans-serif, system-ui, sans-serif; max-width: 42rem; margin: 2rem auto; padding: 0 1rem; line-height: 1.5; color: #111; }
    pre { background: #f4f4f5; padding: 1rem; border-radius: 8px; overflow-x: auto; font-size: 0.85rem; }
    .note { background: #eff6ff; border: 1px solid #bfdbfe; padding: 1rem; border-radius: 8px; margin-top: 1rem; font-size: 0.9rem; }
    .err { background: #fef2f2; border: 1px solid #fecaca; padding: 1rem; border-radius: 8px; color: #991b1b; }
    a { color: #2563eb; }
  </style>
</head>
<body>
  <h1>${escapeHtml(title)}</h1>
  ${bodyHtml}
</body>
</html>`;
}

const port = Number(trimEnv('LINKEDIN_OAUTH_PORT') ?? '3000');
const redirectUri =
  trimEnv('LINKEDIN_REDIRECT_URI') ?? `http://localhost:${port}/callback`;
const STATE_COOKIE = 'linkedin_oauth_state';

function readCookie(req: express.Request, name: string): string | undefined {
  const header = req.headers.cookie;
  if (!header) return undefined;
  for (const part of header.split(';')) {
    const [k, ...rest] = part.trim().split('=');
    if (k === name) return decodeURIComponent(rest.join('='));
  }
  return undefined;
}

function queryOne(value: unknown): string | undefined {
  if (typeof value === 'string') return value;
  if (Array.isArray(value) && typeof value[0] === 'string') return value[0];
  return undefined;
}

const app = express();

app.get('/login', (req, res) => {
  let clientId: string;
  try {
    clientId = requireEnv('LINKEDIN_CLIENT_ID');
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Configuration error';
    res.status(500).send(page('LinkedIn OAuth', `<p class="err">${escapeHtml(msg)}</p>`));
    return;
  }

  const state = randomBytes(16).toString('hex');
  res.setHeader(
    'Set-Cookie',
    `${STATE_COOKIE}=${encodeURIComponent(state)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=600`,
  );

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    redirect_uri: redirectUri,
    state,
    scope: SCOPES.join(' '),
  });
  res.redirect(302, `${LINKEDIN_AUTHORIZE}?${params.toString()}`);
});

app.get('/callback', async (req, res) => {
  const { code, state, error, error_description: errorDescription } = req.query;

  if (typeof error === 'string') {
    const detail = typeof errorDescription === 'string' ? errorDescription : '';
    res.status(400).send(
      page(
        'LinkedIn OAuth denied',
        `<p class="err">${escapeHtml(error)}${detail ? `: ${escapeHtml(detail)}` : ''}</p>
         <p><a href="/login">Try again</a></p>`,
      ),
    );
    return;
  }

  const returnedState = queryOne(state);
  const expectedState = readCookie(req, STATE_COOKIE);
  res.setHeader('Set-Cookie', `${STATE_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);

  if (!returnedState || !expectedState || returnedState !== expectedState) {
    res.status(400).send(
      page(
        'Invalid state',
        `<p class="err">OAuth state did not match this browser session. Common causes: reusing an old callback URL, a second server on port ${port}, or opening /login in one browser profile and the callback in another.</p>
         <p><a href="/login">Start over from /login</a></p>`,
      ),
    );
    return;
  }

  if (typeof code !== 'string' || !code) {
    res.status(400).send(
      page(
        'Missing code',
        `<p class="err">No authorization code in callback.</p>
         <p><a href="/login">Start over</a></p>`,
      ),
    );
    return;
  }

  let clientId: string;
  let clientSecret: string;
  try {
    clientId = requireEnv('LINKEDIN_CLIENT_ID');
    clientSecret = requireEnv('LINKEDIN_CLIENT_SECRET');
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Configuration error';
    res.status(500).send(page('LinkedIn OAuth', `<p class="err">${escapeHtml(msg)}</p>`));
    return;
  }

  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    redirect_uri: redirectUri,
    client_id: clientId,
    client_secret: clientSecret,
  });

  let tokenRes: Response;
  try {
    tokenRes = await fetch(LINKEDIN_ACCESS_TOKEN, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Network error';
    res.status(502).send(page('Token exchange failed', `<p class="err">${escapeHtml(msg)}</p>`));
    return;
  }

  const rawText = await tokenRes.text();
  let payload: unknown;
  try {
    payload = JSON.parse(rawText) as unknown;
  } catch {
    res.status(502).send(
      page(
        'Token exchange failed',
        `<p class="err">LinkedIn returned a non-JSON response (${tokenRes.status}).</p>
         <pre>${escapeHtml(rawText.slice(0, 500))}</pre>`,
      ),
    );
    return;
  }

  if (!tokenRes.ok) {
    res.status(tokenRes.status).send(
      page(
        'Token exchange failed',
        `<p class="err">HTTP ${tokenRes.status}</p>
         <pre>${escapeHtml(JSON.stringify(payload, null, 2))}</pre>
         <p><a href="/login">Try again</a></p>`,
      ),
    );
    return;
  }

  const pretty = JSON.stringify(payload, null, 2);
  res.send(
    page(
      'LinkedIn access token',
      `<p>Success. Copy <code>access_token</code> into <code>.env</code> as <code>LINKEDIN_ACCESS_TOKEN</code>.</p>
       <pre>${escapeHtml(pretty)}</pre>
       <div class="note">
         <strong>Next:</strong> run userinfo with your new token (do not paste tokens into chat):<br />
         <code>curl -s -H "Authorization: Bearer &lt;ACCESS_TOKEN&gt;" https://api.linkedin.com/v2/userinfo</code><br /><br />
         Set <code>LINKEDIN_AUTHOR_ID="urn:li:person:&lt;sub&gt;"</code> using the <code>sub</code> field (or pass the full URN — see <code>src/server/social.ts</code>).
       </div>
       <p><a href="/login">Authorize again</a></p>`,
    ),
  );
});

app.get('/', (_req, res) => {
  res.redirect(302, '/login');
});

const host = trimEnv('LINKEDIN_OAUTH_HOST') ?? '127.0.0.1';

const server = app.listen(port, host, () => {
  console.log(`LinkedIn OAuth helper (local only)`);
  console.log(`  Login:    http://localhost:${port}/login`);
  console.log(`  Redirect: ${redirectUri}`);
});

server.on('error', (err: NodeJS.ErrnoException) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${port} is already in use (often npm run dev or a previous social:linkedin:auth).`);
    console.error(`  Free it: lsof -ti :${port} | xargs kill`);
    console.error(`  Or use another port in .env: LINKEDIN_OAUTH_PORT=3001 and LINKEDIN_REDIRECT_URI=http://localhost:3001/callback (add that redirect in LinkedIn too).`);
    process.exit(1);
  }
  throw err;
});
