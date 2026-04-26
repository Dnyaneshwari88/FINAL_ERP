import pool from './config/db';

const createPurchaseTable = async () => {
    const createTableQuery = `
    CREATE TABLE IF NOT EXISTS purchase_inventory (
      id INT AUTO_INCREMENT PRIMARY KEY,
      purchase_id VARCHAR(50) NOT NULL UNIQUE,
      hostel_id VARCHAR(50) NOT NULL,
      item_name VARCHAR(100) NOT NULL,
      quantity INT NOT NULL,
      purchase_date DATE NOT NULL,
      vendor_name VARCHAR(100) NOT NULL,
      total_cost DECIMAL(10, 2) NOT NULL,
      payment_mode VARCHAR(50) NOT NULL,
      invoice_path VARCHAR(255),
      remarks TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    );
  `;

    try {
        const connection = await pool.getConnection();
        await connection.query(createTableQuery);
        connection.release();
        console.log('Purchase Inventory table created successfully');
    } catch (error) {
        console.error('Error creating Purchase Inventory table:', error);
    } finally {
        process.exit();
    }
};

createPurchaseTable();
