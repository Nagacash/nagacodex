import 'dotenv/config';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { createApiRouter, apiNotFound } from '../src/server/routes.js';

const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? '0.0.0.0';

const app = express();
app.use('/api', createApiRouter());
app.use('/api', apiNotFound);

const vite = await createViteServer({
  server: { middlewareMode: true },
  appType: 'custom',
});

// The blog is static: dev serves the last `npm run build` output.
app.use('/blog', express.static('dist/blog'));
app.use(vite.middlewares);

app.use('*', async (req, res, next) => {
  try {
    const url = req.originalUrl;
    const template = await vite.transformIndexHtml(
      url,
      await (await import('node:fs/promises')).readFile(new URL('../index.html', import.meta.url), 'utf-8'),
    );
    res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
  } catch (e) {
    vite.ssrFixStacktrace(e as Error);
    next(e);
  }
});

app.listen(port, host, () => {
  console.log(`Dev server http://${host === '0.0.0.0' ? 'localhost' : host}:${port}`);
});
