import pool from './config/db';

const checkUsers = async () => {
    try {
        console.log('--- Checking Users Table ---');
        const [columns] = await pool.query('DESCRIBE users');
        console.log('Users Structure:', columns);

        // Also check if there are any roles related to students
        const [roles] = await pool.query('SELECT * FROM roles');
        console.log('Roles:', roles);

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

checkUsers();
