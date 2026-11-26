import type { VercelRequest, VercelResponse } from '@vercel/node';
import { authLoginHandler } from '../../src/server/handlers.js';

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  await authLoginHandler(req, res);
}
