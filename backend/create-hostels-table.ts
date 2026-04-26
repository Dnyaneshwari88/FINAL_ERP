import pool from './config/db';

const createTable = async () => {
  try {
    const query = `
      CREATE TABLE IF NOT EXISTS hostels (
        id VARCHAR(36) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        owner_name VARCHAR(255) NOT NULL,
        contact VARCHAR(20) NOT NULL,
        email VARCHAR(255) NOT NULL,
        address TEXT,
        total_floors INT DEFAULT 0,
        total_rooms INT DEFAULT 0,
        total_beds INT DEFAULT 0,
        room_types JSON,
        date DATE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await pool.query(query);
    console.log('✅ Hostels table created successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating hostels table:', error);
    process.exit(1);
  }
};

createTable();
