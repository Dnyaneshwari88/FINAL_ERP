import pool from './config/db';

const addDescriptionColumn = async () => {
    try {
        console.log('Adding description column to room_types...');

        // Check if column exists first to avoid error
        const [columns] = await pool.query(`SHOW COLUMNS FROM room_types LIKE 'description'`);
        if ((columns as any).length > 0) {
            console.log('Column description already exists.');
        } else {
            await pool.query(`ALTER TABLE room_types ADD COLUMN description TEXT`);
            console.log('✅ Added description column.');
        }

        process.exit(0);
    } catch (error) {
        console.error('❌ Error altering table:', error);
        process.exit(1);
    }
};

addDescriptionColumn();
