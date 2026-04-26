
import pool from './config/db';

const createNoticesTable = async () => {
  try {
    await pool.query('DROP TABLE IF EXISTS notices');
    const query = `
      CREATE TABLE notices(
  id INT AUTO_INCREMENT PRIMARY KEY,
  reference_id VARCHAR(50),
  date DATE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  file_path VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)
  `;
    await pool.query(query);
    console.log('✅ Notices table created successfully');
    process.exit();
  } catch (error) {
    console.error('❌ Error creating notices table:', error);
    process.exit(1);
  }
};

createNoticesTable();
