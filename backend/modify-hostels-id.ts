import pool from './config/db';

const modifyHostelsId = async () => {
    try {
        console.log('🔄 Attempting to modify hostels.id to VARCHAR(36)...');

        // Check if FK exists on expenditure and drop it if so (just in case)
        try {
            await pool.query('ALTER TABLE expenditure DROP FOREIGN KEY expenditure_ibfk_1');
            console.log('✅ Dropped FK expenditure_ibfk_1 (again)');
        } catch (e) {
            // console.log('FK drop failed (expected if not exists)');
        }

        // Attempt modification
        await pool.query('ALTER TABLE hostels MODIFY id VARCHAR(36) NOT NULL');
        console.log('✅ Success: hostels.id is now VARCHAR(36)');

        process.exit(0);
    } catch (error: any) {
        console.error('❌ Error:', error.message);
        if (error.sqlMessage) console.error('SQL Message:', error.sqlMessage);
        process.exit(1);
    }
};

modifyHostelsId();
