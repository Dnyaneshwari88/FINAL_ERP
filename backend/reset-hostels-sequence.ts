import pool from './config/db';

const resetHostels = async () => {
    try {
        console.log('Resetting hostels table...');
        // Disable foreign key checks to allow truncation if there are dependencies
        await pool.query('SET FOREIGN_KEY_CHECKS = 0');

        // Truncate the table - this deletes all data and resets AUTO_INCREMENT to 1
        await pool.query('TRUNCATE TABLE hostels');

        // Re-enable foreign key checks
        await pool.query('SET FOREIGN_KEY_CHECKS = 1');

        console.log('✅ Hostels table truncated. ID counter reset to 1.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error resetting hostels:', error);
        process.exit(1);
    }
};

resetHostels();
