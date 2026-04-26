import pool from './config/db';
import fs from 'fs';

async function debugOccupancy() {
    try {
        let output = '';
        const log = (msg: string) => { console.log(msg); output += msg + '\n'; };
        const table = (data: any) => { console.table(data); output += JSON.stringify(data, null, 2) + '\n'; };

        log('--- Hostels ---');
        // Added occupied and vacant columns
        const [hostels]: any = await pool.query('SELECT id, name, total_beds, occupied, vacant FROM hostels');
        table(hostels);

        log('\n--- Rooms ---');
        const [rooms]: any = await pool.query('SELECT id, room_number, hostel_id, room_type_id FROM rooms');
        table(rooms);

        log('\n--- Room Types ---');
        const [roomTypes]: any = await pool.query('SELECT id, type_name, total_students FROM room_types');
        table(roomTypes);

        log('\n--- Room Allocations ---');
        const [allocations]: any = await pool.query('SELECT id, room_id, student_name FROM room_allocations');
        table(allocations);

        log('\n--- Calculated Occupancy Query ---');
        const query = `
            SELECT 
                h.id,
                h.name,
                (
                    SELECT COUNT(*) 
                    FROM room_allocations ra 
                    JOIN rooms r ON ra.room_id = r.id 
                    WHERE r.hostel_id = h.id
                ) as dynamic_occupied,
                (
                    SELECT COALESCE(SUM(rt.total_students), 0)
                    FROM rooms r
                    JOIN room_types rt ON r.room_type_id = rt.id
                    WHERE r.hostel_id = h.id
                ) as dynamic_capacity
            FROM hostels h
        `;
        const [results]: any = await pool.query(query);
        table(results);

        fs.writeFileSync('debug_output.txt', output);
        console.log('Debug output written to debug_output.txt');
        process.exit(0);

    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

debugOccupancy();
