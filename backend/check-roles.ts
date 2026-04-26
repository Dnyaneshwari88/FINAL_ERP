import pool from './config/db';

async function checkRoles() {
    try {
        const [rows]: any = await pool.query('SELECT * FROM roles LIMIT 5');
        console.log('Roles:', rows);
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

checkRoles();
