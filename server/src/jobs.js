import { Router } from 'express';
import { sql, Activity } from './db.js';

const STATUSES = ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected'];
const router = Router();
const log = (jobId, type, text) => Activity.create({ jobId, type, text });

router.param('id', async (req, res, next, id) => {
  const [[job]] = await sql.query('SELECT * FROM jobs WHERE id = ?', [id]);
  if (!job) return res.status(404).json({ error: 'Job not found' });
  req.job = job;
  next();
});

router.get('/', async (req, res) => {
  const [rows] = await sql.query('SELECT * FROM jobs ORDER BY created_at DESC');
  res.json(rows);
});

router.post('/', async (req, res) => {
  const { company, role, location, link, status = 'Saved', applied_on } = req.body ?? {};
  if (!company?.trim() || !role?.trim() || !STATUSES.includes(status))
    return res.status(400).json({ error: 'Company, role and a valid status are required' });
  const [result] = await sql.query(
    'INSERT INTO jobs (company, role, location, link, status, applied_on) VALUES (?,?,?,?,?,?)',
    [company.trim(), role.trim(), location || null, link || null, status, applied_on || null]);
  await log(result.insertId, 'created', `Added as ${status}`);
  res.status(201).json({ id: result.insertId });
});

router.patch('/:id', async (req, res) => {
  const { status } = req.body ?? {};
  if (!STATUSES.includes(status)) return res.status(400).json({ error: 'Invalid status' });
  await sql.query(
    "UPDATE jobs SET status = ?, applied_on = IF(? = 'Applied', COALESCE(applied_on, CURDATE()), applied_on) WHERE id = ?",
    [status, status, req.job.id]);
  await log(req.job.id, 'status', `${req.job.status} to ${status}`);
  res.sendStatus(204);
});

router.delete('/:id', async (req, res) => {
  await sql.query('DELETE FROM jobs WHERE id = ?', [req.job.id]);
  await Activity.deleteMany({ jobId: req.job.id });
  res.sendStatus(204);
});

router.get('/:id/activity', async (req, res) => {
  res.json(await Activity.find({ jobId: req.job.id }).sort({ createdAt: -1 }));
});

router.post('/:id/activity', async (req, res) => {
  const text = req.body?.text?.trim();
  if (!text) return res.status(400).json({ error: 'Note is empty' });
  res.status(201).json(await log(req.job.id, 'note', text));
});

export default router;
