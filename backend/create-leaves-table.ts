
import pool from './config/db';

const createLeavesTable = async () => {
    try {
        const query = `
      CREATE TABLE IF NOT EXISTS leaves (
        id INT AUTO_INCREMENT PRIMARY KEY,
        student_id VARCHAR(50) NOT NULL,
        leave_id VARCHAR(20) NOT NULL,
        apply_date DATE,
        from_date DATE,
        to_date DATE,
        reason TEXT,
        status ENUM('Pending', 'Approved', 'Rejected') DEFAULT 'Pending',
        approved_by VARCHAR(50) DEFAULT '-',
        remark TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
        await pool.query(query);
        console.log('✅ Leaves table created successfully');
        process.exit();
    } catch (error) {
        console.error('❌ Error creating leaves table:', error);
        process.exit(1);
    }
};

createLeavesTable();
