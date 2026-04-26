import pool from './config/db';

async function testUpsert() {
  console.log('--- Testing Backend UPSERT ---');
  const email = 'student@hostel.com';
  const name = 'Student User';
  const prn = 'PRN-999';

  try {
    // 1. Simulate the controller logic (simplified)
    const [existing]: any = await pool.query('SELECT id FROM students WHERE email = ?', [email]);
    if (existing.length === 0) {
      console.log('Inserting new student record...');
      await pool.query(
        'INSERT INTO students (name, email, student_id) VALUES (?, ?, ?)',
        [name, email, prn]
      );
    } else {
      console.log('Updating existing student record...');
      await pool.query(
        'UPDATE students SET name = ?, student_id = ? WHERE email = ?',
        [name, prn, email]
      );
    }

    // 2. Verify
    const [result]: any = await pool.query('SELECT * FROM students WHERE email = ?', [email]);
    console.table(result);
  } catch (err) {
    console.error('Test failed:', err);
  } finally {
    process.exit();
  }
}

testUpsert();
