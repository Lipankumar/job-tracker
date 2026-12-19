import express, { type NextFunction, type Request, type Response } from 'express';
import { ZodError } from 'zod';
import { HttpError } from '../errors.js';
import { requireAuth } from '../mcp/auth.js';
import { mcpHandler } from '../mcp/transport.js';
import { jobsRouter } from './routes/jobs.js';

export function createApp({ mcpEnabled }: { mcpEnabled: boolean }) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));
  app.get('/healthz', (_req, res) => { res.json({ ok: true }); });
  app.use('/api/jobs', jobsRouter);

  if (mcpEnabled) {
    app.post('/mcp', requireAuth, mcpHandler);
    app.all('/mcp', (_req, res) => { res.set('Allow', 'POST').sendStatus(405); });
  }

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof HttpError) return void res.status(err.status).json({ error: err.message });
    if (err instanceof ZodError) return void res.status(400).json({ error: err.issues[0]?.message ?? 'Invalid input' });
    const status = (err as { status?: number })?.status;
    if (status === 400 || status === 413) return void res.status(status).json({ error: 'Invalid request body' });
    console.error(err);
    res.status(500).json({ error: 'Request failed' });
  });
  return app;
}
