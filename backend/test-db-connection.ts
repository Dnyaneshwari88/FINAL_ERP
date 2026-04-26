// Test MySQL connection with different configurations
import mysql from 'mysql2/promise';

async function testConnection() {
    const configs = [
        { user: 'root', password: '', database: 'hostel_erp' },
        { user: 'root', password: '', database: 'mmcoe' },
        { user: 'root', password: '', database: 'college' },
        { user: 'root', password: 'root', database: 'hostel_erp' },
    ];

    for (const config of configs) {
        try {
            console.log(`\nTesting: user=${config.user}, password=${config.password ? '***' : '(empty)'}, database=${config.database}`);
            const connection = await mysql.createConnection({
                host: 'localhost',
                port: 3306,
                ...config
            });

            const [rows] = await connection.execute('SELECT DATABASE() as db');
            console.log(`✅ SUCCESS! Connected to database:`, rows);

            // List all databases
            const [databases] = await connection.execute('SHOW DATABASES');
            console.log('Available databases:', databases);

            await connection.end();
            break; // Stop on first success
        } catch (error: any) {
            console.log(`❌ FAILED: ${error.message}`);
        }
    }
}

testConnection();
