import pool from './config/db';

const checkTable = async () => {
    try {
        const [rows]: any = await pool.query('DESCRIBE hostels');
        console.log('Hostels Table Schema:');
        console.log(JSON.stringify(rows, null, 2));
        process.exit(0);
    } catch (error) {
        console.error('❌ Error describing table:', error);
        process.exit(1);
    }
};

checkTable();
