import pool from './config/db';
async function check() {
  const [rows]: any = await pool.query('DESCRIBE boys_applications');
  rows.forEach((r: any) => console.log(`${r.Field}: ${r.Type}`));
  process.exit();
}
check();
