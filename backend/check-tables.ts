import pool from './config/db';

const checkTables = async () => {
    try {
        const [rows] = await pool.query('SHOW TABLES');
        console.log('Tables in database:', rows);
    } catch (error) {
        console.error('Error listing tables:', error);
    } finally {
        process.exit();
    }
};

checkTables();
