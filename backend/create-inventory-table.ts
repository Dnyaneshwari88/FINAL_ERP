import pool from './config/db';

const createTable = async () => {
    try {
        const query = `
      CREATE TABLE IF NOT EXISTS inventory (
        id VARCHAR(50) PRIMARY KEY,
        hostel_id VARCHAR(50) NOT NULL,
        item_name VARCHAR(100) NOT NULL,
        quantity INT NOT NULL,
        category VARCHAR(50) NOT NULL,
        purchase_date DATE,
        item_condition VARCHAR(20),
        remarks TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
        await pool.query(query);
        console.log('✅ Inventory table created successfully');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error creating inventory table:', error);
        process.exit(1);
    }
};

createTable();
