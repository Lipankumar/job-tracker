import type { RequestHandler } from 'express';

// Phase 2 placeholder: deny everything. Phase 3 replaces this with JWT verification
// (signature, issuer, audience, expiry, scopes) and sets the authenticated user context.
export const requireAuth: RequestHandler = (_req, res) => {
  res.status(401).set('WWW-Authenticate', 'Bearer').json({ error: 'unauthorized' });
};
