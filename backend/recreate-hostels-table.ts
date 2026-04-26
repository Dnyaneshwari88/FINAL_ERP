import pool from './config/db';

const recreateTable = async () => {
    try {
        console.log('🔄 Recreating hostels table...');

        // 1. Drop FK on expenditure (if exists)
        try {
            await pool.query('ALTER TABLE expenditure DROP FOREIGN KEY expenditure_ibfk_1');
            console.log('✅ Dropped FK expenditure_ibfk_1');
        } catch (err: any) {
            console.log('⚠️ FK expenditure_ibfk_1 might not exist:', err.message);
        }

        // 2. Drop hostels table
        await pool.query('DROP TABLE IF EXISTS hostels');
        console.log('✅ Dropped hostels table');

        // 3. Create hostels table with new schema
        const createQuery = `
            CREATE TABLE hostels (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                owner_name VARCHAR(255) NOT NULL DEFAULT '',
                contact VARCHAR(20) NOT NULL DEFAULT '',
                email VARCHAR(255) NOT NULL DEFAULT '',
                address TEXT,
                total_floors INT DEFAULT 0,
                total_rooms INT DEFAULT 0,
                total_beds INT DEFAULT 0,
                room_types JSON,
                occupied INT DEFAULT 0,
                vacant INT DEFAULT 0,
                date DATE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `;
        await pool.query(createQuery);
        console.log('✅ Created hostels table with new schema (INT ID, +occupied, +vacant, -capacity)');

        // 4. Truncate expenditure table to avoid orphaned records and type mismatch
        // Since we are changing ID type, old UUID references in expenditure are invalid.
        await pool.query('TRUNCATE TABLE expenditure');
        console.log('✅ Truncated expenditure table');

        // 5. Modify expenditure.hostel_id to INT
        await pool.query('ALTER TABLE expenditure MODIFY hostel_id INT');
        console.log('✅ Modified expenditure.hostel_id to INT');

        // 6. Re-add Foreign Key
        await pool.query('ALTER TABLE expenditure ADD CONSTRAINT expenditure_ibfk_1 FOREIGN KEY (hostel_id) REFERENCES hostels(id) ON DELETE CASCADE');
        console.log('✅ Re-added FK expenditure_ibfk_1');

        console.log('🎉 Database refactoring complete!');
        process.exit(0);

    } catch (error) {
        console.error('❌ Error recreating table:', error);
        process.exit(1);
    }
};

recreateTable();
