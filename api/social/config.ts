import type { VercelRequest, VercelResponse } from '@vercel/node';
import { socialConfigHandler } from '../../src/server/handlers.js';

export default function handler(req: VercelRequest, res: VercelResponse): void {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  socialConfigHandler(req, res);
}
