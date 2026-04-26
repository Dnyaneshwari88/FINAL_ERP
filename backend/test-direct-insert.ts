import pool from './config/db';

const testDirectInsert = async () => {
    try {
        console.log('Testing direct insert into purchase table...');

        const query = `
      INSERT INTO purchase 
      (purchase_id, hostel_id, item_name, quantity, purchase_date, vendor_name, total_cost, payment_mode, remarks)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

        const values = [
            'DIRECT-TEST-001',
            'hostel1',
            'Direct Test Item',
            5,
            '2024-02-05',
            'Test Vendor',
            500.00,
            'Cash',
            'Direct insert test'
        ];

        const [result] = await pool.query(query, values);
        console.log('✅ Insert successful! Insert ID:', (result as any).insertId);

        // Verify the insert
        const [rows] = await pool.query('SELECT * FROM purchase WHERE purchase_id = ?', ['DIRECT-TEST-001']);
        console.log('\nInserted record:');
        console.table(rows);

        // Show all records
        const [allRows] = await pool.query('SELECT * FROM purchase ORDER BY created_at DESC');
        console.log(`\nTotal records in purchase table: ${(allRows as any[]).length}`);
        if ((allRows as any[]).length > 0) {
            console.table(allRows);
        }

    } catch (error: any) {
        console.error('❌ Error:', error.message);
    } finally {
        process.exit();
    }
};

testDirectInsert();
