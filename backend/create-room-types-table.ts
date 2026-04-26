import pool from './config/db';

const createRoomTypesTable = async () => {
    try {
        console.log('Creating room_types table...');

        const createTableQuery = `
            CREATE TABLE IF NOT EXISTS room_types (
                id INT AUTO_INCREMENT PRIMARY KEY,
                hostel_id INT NOT NULL,
                type_name VARCHAR(255) NOT NULL,
                total_students INT DEFAULT 0,
                fees DECIMAL(10, 2) DEFAULT 0,
                facilities JSON,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (hostel_id) REFERENCES hostels(id) ON DELETE CASCADE
            )
        `;

        await pool.query(createTableQuery);

        console.log('✅ room_types table created successfully.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error creating room_types table:', error);
        process.exit(1);
    }
};

createRoomTypesTable();
