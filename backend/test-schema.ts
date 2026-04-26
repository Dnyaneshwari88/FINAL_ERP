import pool from './config/db';

async function describe() {
  const [rows] = await pool.query('DESCRIBE complaints');
  console.log(rows);
  process.exit(0);
}

describe();
