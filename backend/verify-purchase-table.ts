import pool from './config/db';

const verifyPurchaseTable = async () => {
    try {
        console.log('Checking if purchase table exists...');

        // Check if table exists
        const [tables] = await pool.query("SHOW TABLES LIKE 'purchase'");

        if ((tables as any[]).length === 0) {
            console.error('❌ ERROR: Table "purchase" does NOT exist!');
            console.log('Creating table now...');

            const createTableQuery = `
        CREATE TABLE purchase (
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

            await pool.query(createTableQuery);
            console.log('✅ Table "purchase" created successfully!');
        } else {
            console.log('✅ Table "purchase" exists');

            // Show table structure
            const [columns] = await pool.query('DESCRIBE purchase');
            console.log('\nTable structure:');
            console.table(columns);

            // Count records
            const [count] = await pool.query('SELECT COUNT(*) as count FROM purchase');
            console.log(`\nCurrent record count: ${(count as any)[0].count}`);
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        process.exit();
    }
};

verifyPurchaseTable();
