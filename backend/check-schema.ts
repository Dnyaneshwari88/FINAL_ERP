import pool from './config/db';

async function checkSchema() {
    try {
        const [rows]: any = await pool.query('DESCRIBE students');
        console.log('Columns:', rows.map((r: any) => r.Field));
    } catch (error) {
        console.error('Error fetching schema:', error);
    }
}

checkSchema();
