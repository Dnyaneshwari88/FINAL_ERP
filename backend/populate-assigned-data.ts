import pool from './config/db';

const populateData = async () => {
    try {
        console.log('--- Populating Assigned Rooms Data ---');

        // 1. Get a hostel and a room type
        const [hostels]: any = await pool.query('SELECT id, name FROM hostels LIMIT 1');
        const [roomTypes]: any = await pool.query('SELECT id, type_name FROM room_types LIMIT 1');

        if (hostels.length === 0 || roomTypes.length === 0) {
            console.log('❌ Create a hostel and room type first!');
            process.exit(1);
        }

        const hostelId = hostels[0].id;
        const roomTypeId = roomTypes[0].id;

        console.log(`Using Hostel: ${hostels[0].name} (ID: ${hostelId})`);
        console.log(`Using Room Type: ${roomTypes[0].type_name} (ID: ${roomTypeId})`);

        // 2. Insert Rooms
        // Room 101 on Floor 1
        await pool.query(`
            INSERT IGNORE INTO rooms (hostel_id, room_type_id, room_number, floor)
            VALUES (?, ?, '101', 1)
        `, [hostelId, roomTypeId]);

        // Room 107 on Floor 3 (From Screenshot)
        await pool.query(`
            INSERT IGNORE INTO rooms (hostel_id, room_type_id, room_number, floor)
            VALUES (?, ?, '107', 3)
        `, [hostelId, roomTypeId]);

        // Room 202 on Floor 2
        await pool.query(`
            INSERT IGNORE INTO rooms (hostel_id, room_type_id, room_number, floor)
            VALUES (?, ?, '202', 2)
        `, [hostelId, roomTypeId]);

        console.log('✅ Rooms inserted');

        // 3. Get Room IDs
        const [rooms]: any = await pool.query('SELECT id, room_number FROM rooms WHERE hostel_id = ?', [hostelId]);

        // 4. Allocate Students
        const room107 = rooms.find((r: any) => r.room_number === '107');
        if (room107) {
            await pool.query(`INSERT IGNORE INTO room_allocations (room_id, student_name) VALUES (?, 'Kalyni Karpe')`, [room107.id]);
            await pool.query(`INSERT IGNORE INTO room_allocations (room_id, student_name) VALUES (?, 'Dnyaneshwari Gade')`, [room107.id]);
        }

        const room101 = rooms.find((r: any) => r.room_number === '101');
        if (room101) {
            await pool.query(`INSERT IGNORE INTO room_allocations (room_id, student_name) VALUES (?, 'John Doe')`, [room101.id]);
        }

        console.log('✅ Allocations inserted');
        process.exit(0);
    } catch (error) {
        console.error('Error populating data:', error);
        process.exit(1);
    }
};

populateData();
