import pool from './config/db';

const createPurchaseTable = async () => {
    const createTableQuery = `
    CREATE TABLE IF NOT EXISTS purchase (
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
        console.log('✅ Table purchase created successfully.');

        // Seed data if empty
        const [rows] = await connection.query('SELECT count(*) as count FROM purchase');
        const count = (rows as any)[0].count;

        if (count === 0) {
            console.log('Seeding data into purchase...');
            const insertQuery = `
            INSERT INTO purchase 
            (purchase_id, hostel_id, item_name, quantity, purchase_date, vendor_name, total_cost, payment_mode, remarks)
            VALUES 
            ('PUR-NEW-001', 'hostel1', 'Bunk Beds', 10, '2023-11-01', 'Furniture Hub', 150000, 'Online', 'New beds for Block A'),
            ('PUR-NEW-002', 'hostel2', 'Curtains', 50, '2023-11-05', 'Textile Mart', 25000, 'Cash', 'Replacement curtains')
        `;
            await connection.query(insertQuery);
            console.log('✅ Seed data inserted into purchase.');
        }

        connection.release();
    } catch (error) {
        console.error('Error creating purchase table:', error);
    } finally {
        process.exit();
    }
};

createPurchaseTable();
