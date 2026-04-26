import pool from './config/db';

const updateTable = async () => {
    const queries = [
        "ALTER TABLE hostels ADD COLUMN owner_name VARCHAR(255) NOT NULL DEFAULT ''",
        "ALTER TABLE hostels ADD COLUMN contact VARCHAR(20) NOT NULL DEFAULT ''",
        "ALTER TABLE hostels ADD COLUMN email VARCHAR(255) NOT NULL DEFAULT ''",
        "ALTER TABLE hostels ADD COLUMN total_floors INT DEFAULT 0",
        "ALTER TABLE hostels ADD COLUMN total_rooms INT DEFAULT 0",
        "ALTER TABLE hostels ADD COLUMN total_beds INT DEFAULT 0",
        "ALTER TABLE hostels ADD COLUMN room_types JSON",
    ];

    console.log('🔄 updating hostels table...');

    for (const query of queries) {
        try {
            await pool.query(query);
            console.log(`✅ Executed: ${query}`);
        } catch (err: any) {
            if (err.code === 'ER_DUP_FIELDNAME') {
                console.log(`⚠️ Column already exists (skipped): ${query}`);
            } else {
                console.log(`❌ Failed: ${query} - ${err.message}`);
                // Continuing to next query even if one fails
            }
        }
    }

    console.log('✅ Hostels table update process completed');
    process.exit(0);
};

updateTable();
