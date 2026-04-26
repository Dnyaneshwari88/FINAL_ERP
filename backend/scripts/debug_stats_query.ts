
import mysql from 'mysql2/promise';
import config from 'config';

const dbConfig: any = config.get('db');

async function testQuery() {
    const connection = await mysql.createConnection({
        host: dbConfig.host,
        port: dbConfig.port,
        user: dbConfig.user,
        password: dbConfig.password,
        database: dbConfig.database,
    });

    try {
        const [rows]: any = await connection.execute(`
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN status = 'Resolved' THEN 1 ELSE 0 END) as resolved,
                SUM(CASE WHEN status != 'Resolved' THEN 1 ELSE 0 END) as open
            FROM complaints
        `);
        console.log('Query Result:', rows[0]);
        console.log('Types:', {
            total: typeof rows[0].total,
            resolved: typeof rows[0].resolved,
            open: typeof rows[0].open
        });
    } catch (err) {
        console.error('Query Error:', err);
    } finally {
        await connection.end();
    }
}

testQuery();
