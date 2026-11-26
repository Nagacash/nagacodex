import type { VercelRequest, VercelResponse } from '@vercel/node';
import { authLogoutHandler } from '../../src/server/handlers.js';

export default function handler(req: VercelRequest, res: VercelResponse): void {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  authLogoutHandler(req, res);
}
