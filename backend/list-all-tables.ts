import pool from './config/db';

const listTables = async () => {
    try {
        const [tables] = await pool.query("SHOW TABLES");
        console.log('All tables in database:');
        (tables as any[]).forEach(t => {
            const tableName = Object.values(t)[0];
            console.log(`  - ${tableName}`);
        });
    } catch (error: any) {
        console.error('Error:', error.message);
    } finally {
        process.exit();
    }
};

listTables();
