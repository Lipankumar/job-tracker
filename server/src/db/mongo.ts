import mongoose from 'mongoose';
import { env } from '../config/env.js';

export const Activity = mongoose.model('Activity', new mongoose.Schema(
  { jobId: { type: Number, index: true }, type: String, text: { type: String, maxlength: 2000 } },
  { timestamps: true }
));

export const connectMongo = () => mongoose.connect(env.MONGO_URL);
