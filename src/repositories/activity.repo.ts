import { Activity } from '../db/mongo.js';

export const activityRepo = {
  log: (jobId: number, type: string, text: string) => Activity.create({ jobId, type, text }),
  list: (jobId: number) => Activity.find({ jobId }).sort({ createdAt: -1 }),
  removeFor: (jobId: number) => Activity.deleteMany({ jobId }),
};
