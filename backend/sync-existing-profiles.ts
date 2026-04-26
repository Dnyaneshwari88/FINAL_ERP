import pool from './config/db';

async function syncAll() {
  console.log('--- Starting Global Sync ---');
  try {
    // 1. Sync Boys
    const [boys]: any = await pool.query('SELECT student_name, prn_no, candidate_email FROM boys_applications');
    console.log(`Checking ${boys.length} boys applications...`);
    for (const app of boys) {
      const [res]: any = await pool.query(
        'UPDATE students SET name = ?, student_id = ? WHERE email = ?',
        [app.student_name, app.prn_no, app.candidate_email]
      );
      if (res.affectedRows > 0) console.log(`  Synced boy: ${app.student_name}`);
    }

    // 2. Sync Girls
    const [girls]: any = await pool.query('SELECT student_name, prn_no, candidate_email FROM girls_applications');
    console.log(`Checking ${girls.length} girls applications...`);
    for (const app of girls) {
      const [res]: any = await pool.query(
        'UPDATE students SET name = ?, student_id = ? WHERE email = ?',
        [app.student_name, app.prn_no, app.candidate_email]
      );
      if (res.affectedRows > 0) console.log(`  Synced girl: ${app.student_name}`);
    }

    console.log('--- Sync Completed ---');
  } catch (err) {
    console.error('Migration failed:', err);
  } finally {
    process.exit();
  }
}

syncAll();
