import pool from './config/db';
import { v4 as uuidv4 } from 'uuid';

async function testInsert() {
    try {
        const id = uuidv4();
        const date = new Date().toISOString().split('T')[0];
        const room_types = JSON.stringify(['1 bed']);

        console.log('Attempting insert with ID:', id, 'Date:', date);

        await pool.query(
            'INSERT INTO hostels (id, name, owner_name, contact, email, address, total_floors, total_rooms, total_beds, room_types, date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [id, 'SQL Test Hostel', 'Owner', '123', 'test@test.com', 'Addr', 1, 1, 1, room_types, date]
        );
        console.log('✅ SQL Insert Successful');
        process.exit(0);
    } catch (error: any) {
        console.error('❌ SQL Insert Failed:', error);
        process.exit(1);
    }
}

testInsert();
