import express, { type Request, type Response } from 'express';
import {
  authLoginHandler,
  authLogoutHandler,
  authMeHandler,
  socialConfigHandler,
  socialPublishHandler,
} from './handlers.js';
import { sendJson } from './auth.js';

export function createApiRouter(): express.Router {
  const router = express.Router();

  router.post('/auth/login', (req, res) => {
    void authLoginHandler(req, res);
  });
  router.post('/auth/logout', (req, res) => {
    authLogoutHandler(req, res);
  });
  router.get('/auth/me', (req, res) => {
    authMeHandler(req, res);
  });
  router.get('/social/config', (req, res) => {
    socialConfigHandler(req, res);
  });
  router.post('/social/publish', (req, res) => {
    void socialPublishHandler(req, res);
  });

  return router;
}

export function apiNotFound(_req: Request, res: Response): void {
  sendJson(res, 404, { error: 'Not found' });
}
