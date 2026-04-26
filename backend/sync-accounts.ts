import pool from './config/db';
import bcrypt from 'bcryptjs';

const STUDENT_ROLE_ID = 'b824cd0a-ce10-11f0-81e3-beeb6dbb4b94';
const DEFAULT_PASS = '123456';

async function sync() {
  console.log('--- Account Syncing Started ---');
  try {
    // 1. Get all students
    const [students]: any = await pool.query('SELECT name, email FROM students WHERE email IS NOT NULL AND email != \'\'');
    console.log(`Checking ${students.length} students...`);

    const hashedPassword = await bcrypt.hash(DEFAULT_PASS, 10);

    for (const student of students) {
      // 2. Check if user exists
      const [users]: any = await pool.query('SELECT id FROM users WHERE email = ?', [student.email]);
      
      if (users.length === 0) {
        console.log(`Creating user record for: ${student.email} (${student.name})`);
        await pool.query(
          'INSERT INTO users (id, email, password, full_name, role_id, is_active) VALUES (UUID(), ?, ?, ?, ?, 1)',
          [student.email, hashedPassword, student.name, STUDENT_ROLE_ID]
        );
      } else {
        console.log(`User already exists for: ${student.email}`);
      }
    }

    console.log('--- Account Syncing Completed ---');
  } catch (err) {
    console.error('Sync failed:', err);
  } finally {
    process.exit();
  }
}

sync();
