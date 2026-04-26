import pool from './config/db';

const checkSchema = async () => {
    try {
        console.log('--- Checking Tables ---');
        const [tables] = await pool.query('SHOW TABLES');
        console.log('Tables:', tables);

        const tablesToCheck = ['rooms', 'students', 'allocations', 'room_allocations'];
        for (const table of tablesToCheck) {
            try {
                const [columns] = await pool.query(`DESCRIBE ${table}`);
                console.log(`\nStructure of ${table}:`, columns);
            } catch (e) {
                console.log(`\nTable ${table} does not exist.`);
            }
        }
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

checkSchema();
