import pool from './config/db';

const clearPurchaseTable = async () => {
    try {
        const connection = await pool.getConnection();
        await connection.query('TRUNCATE TABLE purchase');
        console.log('✅ Table "purchase" cleared (truncated). No records remaining.');
        connection.release();
    } catch (error) {
        console.error('Error clearing purchase table:', error);
    } finally {
        process.exit();
    }
};

clearPurchaseTable();
