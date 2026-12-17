import express from 'express';
import jobs from './jobs.js';
import { connectMongo } from './db.js';

const app = express();
app.use(express.json());
app.use('/api/jobs', jobs);
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: 'Request failed' });
});

await connectMongo();
const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`API on http://localhost:${port}`));
