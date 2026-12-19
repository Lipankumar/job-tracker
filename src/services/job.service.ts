import { z } from 'zod';
import { HttpError } from '../errors.js';
import { activityRepo } from '../repositories/activity.repo.js';
import { jobRepo, STATUSES } from '../repositories/job.repo.js';

const optional = (max: number) => z.string().trim().max(max).optional().transform((v) => v || null);
const createSchema = z.object({
  company: z.string().trim().min(1, 'Company is required').max(120),
  role: z.string().trim().min(1, 'Role is required').max(120),
  location: optional(120),
  link: z.union([z.literal(''), z.string().url().max(500)]).optional().transform((v) => v || null),
  status: z.enum(STATUSES).default('Saved'),
  applied_on: z.union([z.literal(''), z.string().date()]).optional().transform((v) => v || null),
}).strict();
const statusSchema = z.object({ status: z.enum(STATUSES) });
const noteSchema = z.object({ text: z.string().trim().min(1, 'Note is empty').max(2000) });

async function requireJob(id: number) {
  const job = await jobRepo.find(id);
  if (!job) throw new HttpError(404, 'Job not found');
  return job;
}

export const jobService = {
  list: () => jobRepo.list(),

  async create(input: unknown) {
    const data = createSchema.parse(input ?? {});
    const id = await jobRepo.insert(data);
    await activityRepo.log(id, 'created', `Added as ${data.status}`);
    return { id };
  },

  async updateStatus(id: number, input: unknown) {
    const { status } = statusSchema.parse(input ?? {});
    const job = await requireJob(id);
    await jobRepo.updateStatus(id, status);
    await activityRepo.log(id, 'status', `${job.status} to ${status}`);
  },

  async remove(id: number) {
    await requireJob(id);
    await jobRepo.remove(id);
    await activityRepo.removeFor(id);
  },

  async activity(id: number) {
    await requireJob(id);
    return activityRepo.list(id);
  },

  async addNote(id: number, input: unknown) {
    const { text } = noteSchema.parse(input ?? {});
    await requireJob(id);
    return activityRepo.log(id, 'note', text);
  },
};
