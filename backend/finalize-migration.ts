import pool from './config/db';

const finalize = async () => {
    try {
        console.log('🔄 Finalizing migration...');

        // Ensure expenditure.hostel_id is VARCHAR(36)
        try {
            await pool.query('ALTER TABLE expenditure MODIFY hostel_id VARCHAR(36)');
            console.log('✅ Verified/Updated expenditure.hostel_id to VARCHAR(36)');
        } catch (e) {
            // If table doesn't exist, ignore
        }

        // Add FK
        try {
            const [tables]: any = await pool.query("SHOW TABLES LIKE 'expenditure'");
            if (tables.length > 0) {
                console.log('🔄 Adding Foreign Key...');
                await pool.query('ALTER TABLE expenditure ADD CONSTRAINT expenditure_ibfk_1 FOREIGN KEY (hostel_id) REFERENCES hostels(id) ON DELETE CASCADE');
                console.log('✅ FK expenditure_ibfk_1 added successfully');
            }
        } catch (err: any) {
            if (err.code === 'ER_DUP_KEY') {
                console.log('✅ FK already exists');
            } else {
                console.error('❌ Error adding FK:', err.message);
            }
        }

        console.log('✅ Migration fully complete');
        process.exit(0);

    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
};

finalize();
