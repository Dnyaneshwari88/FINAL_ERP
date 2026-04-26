import pool from './config/db';

async function addDateColumn() {
    try {
        await pool.query('ALTER TABLE hostels ADD COLUMN date DATE');
        console.log('✅ Added date column to hostels table');
        process.exit(0);
    } catch (error: any) {
        if (error.code === 'ER_DUP_FIELDNAME') {
            console.log('ℹ️ Date column already exists');
        } else {
            console.error('❌ Error adding date column:', error);
        }
        process.exit(1);
    }
}

addDateColumn();
