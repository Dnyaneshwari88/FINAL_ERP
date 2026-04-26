import pool from './config/db';

async function checkUsers() {
    try {
        const [rows]: any = await pool.query('SELECT id, email, role_id, is_active FROM users LIMIT 10');
        console.log('Users found:', rows);
        process.exit(0);
    } catch (error: any) {
        console.error('Error fetching users:', error.message);
        process.exit(1);
    }
}

checkUsers();
