import mysql from 'mysql2/promise';
import { env } from '../config/env.js';

export const sql = mysql.createPool({ uri: env.MYSQL_URL, dateStrings: true });
