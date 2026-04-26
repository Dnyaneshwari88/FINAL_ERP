import pool from './config/db';

const createStudentsTable = async () => {
    try {
        await pool.query(`
      CREATE TABLE IF NOT EXISTS students (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        student_id VARCHAR(50) UNIQUE NOT NULL,
        department VARCHAR(100),
        year VARCHAR(20),
        address TEXT,
        contact VARCHAR(20),
        email VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        console.log('✅ Students table created successfully');
    } catch (error) {
        console.error('❌ Error creating students table:', error);
    } finally {
        process.exit();
    }
};

createStudentsTable();
