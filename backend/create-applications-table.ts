import pool from './config/db';

async function createApplicationsTable() {
  try {
    const connection = await pool.getConnection();

    console.log('Creating applications table...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS applications (
        id INT AUTO_INCREMENT PRIMARY KEY,
        student_id INT NULL,
        prn_no VARCHAR(100),
        course VARCHAR(100),
        year VARCHAR(50),
        student_name VARCHAR(255),
        fathers_name VARCHAR(255),
        fathers_occupation VARCHAR(255),
        mothers_name VARCHAR(255),
        mothers_occupation VARCHAR(255),
        local_guardian VARCHAR(255) NULL,
        guardian_relation VARCHAR(255) NULL,
        date_of_birth DATE,
        gender VARCHAR(50),
        blood_group VARCHAR(10),
        medical_history TEXT NULL,
        
        permanent_address JSON,
        communication_address JSON,
        guardian_address JSON NULL,
        
        parent_aadhar VARCHAR(50),
        parent_aadhar_mobile VARCHAR(50),
        student_aadhar VARCHAR(50),
        student_aadhar_mobile VARCHAR(50),
        guardian_aadhar VARCHAR(50) NULL,
        guardian_aadhar_mobile VARCHAR(50) NULL,
        candidate_email VARCHAR(255),
        parent_email VARCHAR(255),
        alternate_mobile_candidate VARCHAR(50) NULL,
        alternate_mobile_parent VARCHAR(50) NULL,

        status VARCHAR(50) DEFAULT 'Pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    
    console.log('✅ applications table created successfully!');
    connection.release();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating applications table:', error);
    process.exit(1);
  }
}

createApplicationsTable();
