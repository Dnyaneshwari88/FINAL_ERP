import pool from './config/db';

async function checkRoomTypes() {
    try {
        const [rows]: any = await pool.query('DESCRIBE room_types');
        console.log('Columns:', rows.map((r: any) => r.Field));
    } catch (error) {
        console.error('Error fetching schema:', error);
    }
}

checkRoomTypes();
