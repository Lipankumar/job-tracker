import mysql from 'mysql2/promise';
import mongoose from 'mongoose';

export const sql = mysql.createPool({ uri: process.env.MYSQL_URL, dateStrings: true });

export const Activity = mongoose.model('Activity', new mongoose.Schema(
  { jobId: { type: Number, index: true }, type: String, text: { type: String, maxlength: 2000 } },
  { timestamps: true }
));

export const connectMongo = () => mongoose.connect(process.env.MONGO_URL);
