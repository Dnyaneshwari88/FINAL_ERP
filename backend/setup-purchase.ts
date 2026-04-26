import pool from './config/db';

const setupPurchaseModule = async () => {
    console.log('Checking Purchase Module Database Setup...');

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
        await connection.query(createTableQuery); // Ensure table exists
        console.log('✅ Table purchase_inventory verified/created.');

        // Check for existing data
        const [rows] = await connection.query('SELECT count(*) as count FROM purchase_inventory');
        const count = (rows as any)[0].count;

        if (count === 0) {
            console.log('Table is empty. Seeding test data...');
            const insertQuery = `
            INSERT INTO purchase_inventory 
            (purchase_id, hostel_id, item_name, quantity, purchase_date, vendor_name, total_cost, payment_mode, remarks)
            VALUES 
            ('PUR001', 'hostel1', 'Mattresses', 50, '2023-10-01', 'SleepWell Corp', 250000, 'Bank Transfer', 'Initial setup for Hostel 1'),
            ('PUR002', 'hostel2', 'Study Tables', 20, '2023-10-05', 'Furniture World', 80000, 'Cheque', 'New tables for reading room')
        `;
            await connection.query(insertQuery);
            console.log('✅ Seed data inserted.');
        } else {
            console.log(`✅ Table has ${count} records.`);
        }

        connection.release();
        console.log('Setup finished.');
    } catch (error) {
        console.error('❌ Error setting up purchase module:', error);
    } finally {
        process.exit();
    }
};

setupPurchaseModule();
