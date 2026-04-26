
import pool from './config/db';

const checkAllocations = async () => {
    try {
        console.log('--- Checking Room Allocations ---');
        const [rows]: any = await pool.query('SELECT * FROM room_allocations');
        console.log(`Count: ${rows.length}`);
        console.log('Allocations:', JSON.stringify(rows, null, 2));
    } catch (error) {
        console.error('Error:', error);
    } finally {
        process.exit();
    }
};

checkAllocations();
