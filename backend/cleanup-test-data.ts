import pool from './config/db';

const cleanup = async () => {
    try {
        console.log('🧹 Cleaning up test data...');
        const [result]: any = await pool.query("DELETE FROM hostels WHERE name LIKE 'Test Hostel%' OR name = 'Browser Test Hostel'");
        console.log(`✅ Deleted ${result.affectedRows} test hostels.`);
        process.exit(0);
    } catch (error) {
        console.error('❌ Error cleaning up:', error);
        process.exit(1);
    }
};

cleanup();
