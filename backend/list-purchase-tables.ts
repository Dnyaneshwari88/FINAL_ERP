import pool from './config/db';

const listPurchaseTables = async () => {
    try {
        const [rows] = await pool.query("SHOW TABLES LIKE 'purchase%'");
        console.log('Tables found:', rows);
    } catch (error) {
        console.error('Error:', error);
    } finally {
        process.exit();
    }
};

listPurchaseTables();
