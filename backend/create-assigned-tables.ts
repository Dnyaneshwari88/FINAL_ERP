import pool from './config/db';

const createTables = async () => {
    try {
        console.log('--- Creating Assigned Rooms Tables ---');

        // 1. Create rooms table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS rooms (
                id INT AUTO_INCREMENT PRIMARY KEY,
                hostel_id INT NOT NULL,
                room_type_id INT NOT NULL,
                room_number VARCHAR(50) NOT NULL,
                floor INT NOT NULL,
                FOREIGN KEY (hostel_id) REFERENCES hostels(id) ON DELETE CASCADE,
                FOREIGN KEY (room_type_id) REFERENCES room_types(id) ON DELETE CASCADE,
                UNIQUE KEY unique_room (hostel_id, room_number)
            )
        `);
        console.log('✅ Created rooms table');

        // 2. Create room_allocations table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS room_allocations (
                id INT AUTO_INCREMENT PRIMARY KEY,
                room_id INT NOT NULL,
                student_name VARCHAR(100) NOT NULL,
                FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
            )
        `);
        console.log('✅ Created room_allocations table');

        process.exit(0);
    } catch (error) {
        console.error('Error creating tables:', error);
        process.exit(1);
    }
};

createTables();
