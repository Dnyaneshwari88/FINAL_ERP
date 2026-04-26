import pool from './config/db';

async function resetTable() {
    try {
        console.log('Checking for FK constraints...');

        // Try to drop the FK if it exists on users table
        try {
            await pool.query('ALTER TABLE users DROP FOREIGN KEY fk_hostel');
            console.log('✅ Dropped foreign key fk_hostel from users table');
        } catch (e: any) {
            console.log('ℹ️ FK fk_hostel might not exist or error:', e.message);
        }

        console.log('Dropping table...');
        await pool.query('DROP TABLE IF EXISTS hostels');
        console.log('✅ Table dropped');

        console.log('Creating table...');
        const query = `
            CREATE TABLE hostels (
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
        console.log('✅ Table created with new schema');

        const [rows]: any = await pool.query('DESCRIBE hostels');
        console.log('New Schema:', rows);

        process.exit(0);
    } catch (error: any) {
        console.error('❌ Error resetting table:', error.message);
        process.exit(1);
    }
}

resetTable();
