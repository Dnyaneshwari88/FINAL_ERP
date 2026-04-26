import pool from './config/db';

async function createGenderApplicationsTables() {
  try {
    const connection = await pool.getConnection();

    console.log('Dropping existing applications table...');
    await connection.query('DROP TABLE IF EXISTS applications');

    const createTableQuery = `
      (
        id VARCHAR(36) PRIMARY KEY,
        student_id VARCHAR(36) NULL,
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
    `;

    console.log('Creating boys_applications table...');
    await connection.query(`CREATE TABLE IF NOT EXISTS boys_applications ${createTableQuery}`);

    console.log('Creating girls_applications table...');
    await connection.query(`CREATE TABLE IF NOT EXISTS girls_applications ${createTableQuery}`);
    
    console.log('✅ boys_applications and girls_applications tables created successfully!');
    connection.release();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating gender applications tables:', error);
    process.exit(1);
  }
}

createGenderApplicationsTables();
