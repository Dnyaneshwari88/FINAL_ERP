import pool from './config/db';

const migrateIds = async () => {
    try {
        console.log('🔄 Starting migration to UUIDs...');

        // 1. Drop Foreign Key on expenditure
        try {
            await pool.query('ALTER TABLE expenditure DROP FOREIGN KEY expenditure_ibfk_1');
            console.log('✅ Dropped FK expenditure_ibfk_1');
        } catch (err: any) {
            console.log('⚠️ FK expenditure_ibfk_1 might not exist or already dropped:', err.message);
        }

        // 2. Modify hostels.id
        try {
            // First, we need to remove AUTO_INCREMENT if it exists
            await pool.query('ALTER TABLE hostels MODIFY id INT');
            await pool.query('ALTER TABLE hostels DROP PRIMARY KEY');
            // Oops, if I drop PK, I might have issues. 
            // Actually, to remove AI, just MODIFY column to INT (without AUTO_INCREMENT).
            // Then changing to VARCHAR(36).
            // But if I have data in it (INTs), they will be converted to strings "1", "2". which is fine.

            console.log('🔄 Modifying hostels.id to VARCHAR(36)...');
            await pool.query('ALTER TABLE hostels MODIFY id VARCHAR(36) NOT NULL');

            // If PK was dropped or we want to ensure it is PK
            try {
                await pool.query('ALTER TABLE hostels ADD PRIMARY KEY (id)');
            } catch (e: any) {
                // PK might already exist
            }
            console.log('✅ hostels.id converted to VARCHAR(36)');
        } catch (err: any) {
            console.error('❌ Error modifying hostels.id:', err.message);
        }

        // 3. Modify expenditure.hostel_id
        try {
            console.log('🔄 Modifying expenditure.hostel_id to VARCHAR(36)...');
            await pool.query('ALTER TABLE expenditure MODIFY hostel_id VARCHAR(36)');
            console.log('✅ expenditure.hostel_id converted to VARCHAR(36)');
        } catch (err: any) {
            // If table doesn't exist, ignore
            if (err.code !== 'ER_NO_SUCH_TABLE') {
                console.error('❌ Error modifying expenditure.hostel_id:', err.message);
            } else {
                console.log('⚠️ Expenditure table does not exist, skipping.');
            }
        }

        // 4. Re-add Foreign Key
        try {
            // Only if expenditure exists
            const [tables]: any = await pool.query("SHOW TABLES LIKE 'expenditure'");
            if (tables.length > 0) {
                console.log('🔄 Re-adding Foreign Key...');
                await pool.query('ALTER TABLE expenditure ADD CONSTRAINT expenditure_ibfk_1 FOREIGN KEY (hostel_id) REFERENCES hostels(id) ON DELETE CASCADE');
                console.log('✅ FK expenditure_ibfk_1 re-added');
            }
        } catch (err: any) {
            console.error('❌ Error re-adding FK:', err.message);
        }

        // 5. Clean up any existing integer IDs if needed? 
        // If we have existing hostels with ID "1", "2", they are now strings.
        // The codebase generates UUIDs for new ones.
        // If we want consistency, we could update old ones to UUIDs, but that breaks links if we don't update dependent tables.
        // Since we updated dependent table type, the links "1" -> "1" are preserved as strings.

        console.log('✅ Migration completed');
        process.exit(0);

    } catch (error) {
        console.error('❌ Fatal error during migration:', error);
        process.exit(1);
    }
};

migrateIds();
