import pool from './config/db';

const showCreate = async () => {
    try {
        const [rows]: any = await pool.query('SHOW CREATE TABLE expenditure');
        console.log('Expenditure Table Definition:');
        console.log(rows[0]['Create Table']);

        const [hostelRows]: any = await pool.query('SHOW CREATE TABLE hostels');
        console.log('Hostels Table Definition:');
        console.log(hostelRows[0]['Create Table']);

        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
};

showCreate();
