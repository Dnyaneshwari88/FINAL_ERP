import pool from './config/db';

async function dropTable() {
    try {
        await pool.query('DROP TABLE IF EXISTS hostels');
        console.log('✅ Dropped hostels table');
        process.exit(0);
    } catch (error: any) {
        console.error('❌ Error dropping table:', error.message);
        process.exit(1);
    }
}

dropTable();
