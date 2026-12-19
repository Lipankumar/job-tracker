import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import { sql } from '../db/mysql.js';

export const STATUSES = ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected'] as const;
export type Status = (typeof STATUSES)[number];

export interface Job extends RowDataPacket {
  id: number; company: string; role: string; location: string | null; link: string | null;
  status: Status; applied_on: string | null; created_at: string;
}
export interface NewJob {
  company: string; role: string; location: string | null; link: string | null;
  status: Status; applied_on: string | null;
}

export const jobRepo = {
  async list(): Promise<Job[]> {
    const [rows] = await sql.query<Job[]>('SELECT * FROM jobs ORDER BY created_at DESC');
    return rows;
  },
  async find(id: number): Promise<Job | undefined> {
    const [rows] = await sql.query<Job[]>('SELECT * FROM jobs WHERE id = ?', [id]);
    return rows[0];
  },
  async insert(j: NewJob): Promise<number> {
    const [r] = await sql.query<ResultSetHeader>(
      'INSERT INTO jobs (company, role, location, link, status, applied_on) VALUES (?,?,?,?,?,?)',
      [j.company, j.role, j.location, j.link, j.status, j.applied_on]);
    return r.insertId;
  },
  async updateStatus(id: number, status: Status): Promise<void> {
    await sql.query(
      "UPDATE jobs SET status = ?, applied_on = IF(? = 'Applied', COALESCE(applied_on, CURDATE()), applied_on) WHERE id = ?",
      [status, status, id]);
  },
  async remove(id: number): Promise<void> {
    await sql.query('DELETE FROM jobs WHERE id = ?', [id]);
  },
};
