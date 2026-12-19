import { Router } from 'express';
import { HttpError } from '../../errors.js';
import { jobService } from '../../services/job.service.js';

const jobId = (raw: unknown) => {
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 1) throw new HttpError(404, 'Job not found');
  return n;
};

export const jobsRouter = Router();
jobsRouter.get('/', async (_req, res) => { res.json(await jobService.list()); });
jobsRouter.post('/', async (req, res) => { res.status(201).json(await jobService.create(req.body)); });
jobsRouter.patch('/:id', async (req, res) => {
  await jobService.updateStatus(jobId(req.params.id), req.body);
  res.sendStatus(204);
});
jobsRouter.delete('/:id', async (req, res) => {
  await jobService.remove(jobId(req.params.id));
  res.sendStatus(204);
});
jobsRouter.get('/:id/activity', async (req, res) => { res.json(await jobService.activity(jobId(req.params.id))); });
jobsRouter.post('/:id/activity', async (req, res) => {
  res.status(201).json(await jobService.addNote(jobId(req.params.id), req.body));
});
