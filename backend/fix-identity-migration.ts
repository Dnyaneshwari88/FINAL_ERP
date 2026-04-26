import pool from './config/db';

async function fixDatabaseIdentityIssues() {
  try {
    const connection = await pool.getConnection();
    console.log('--- Database Identity Fix and Migration ---');

    console.log('1. Correcting application table column types...');
    // Change student_id from INT to VARCHAR(36) to properly store UUID strings
    await connection.query('ALTER TABLE boys_applications MODIFY student_id VARCHAR(36) NULL');
    await connection.query('ALTER TABLE girls_applications MODIFY student_id VARCHAR(36) NULL');
    console.log('✅ Application table columns updated to VARCHAR(36)');

    console.log('2. Repairing identity leakage (Matching existing forms to correct users)...');
    // Using COLLATE to fix the 'Illegal mix of collations' error
    await connection.query(`
      UPDATE boys_applications ba 
      JOIN users u ON ba.candidate_email COLLATE utf8mb4_unicode_ci = u.email COLLATE utf8mb4_unicode_ci
      SET ba.student_id = u.id 
      WHERE ba.student_id = '0' OR ba.student_id IS NULL OR ba.student_id = ''
    `);
    
    await connection.query(`
      UPDATE girls_applications ga 
      JOIN users u ON ga.candidate_email COLLATE utf8mb4_unicode_ci = u.email COLLATE utf8mb4_unicode_ci
      SET ga.student_id = u.id 
      WHERE ga.student_id = '0' OR ga.student_id IS NULL OR ga.student_id = ''
    `);
    console.log('✅ Identity mapping for existing records repaired');

    console.log('3. Ensuring students table compatibility...');
    // Ensure the students table student_id (the secondary one) is also a string if needed
    // But usually students.student_id is the PRN (string). 
    // We'll leave it unless specifically identified as a problem.

    connection.release();
    console.log('--- Identity Migration Complete ---');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

fixDatabaseIdentityIssues();
