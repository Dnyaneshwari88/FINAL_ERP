const mysql = require('mysql2/promise');

async function checkDatabases() {
    // Try connecting without specifying a database first
    try {
        const conn = await mysql.createConnection({
            host: 'localhost',
            port: 3306,
            user: 'root',
            password: 'root'
        });
        
        console.log('✅ Connected successfully!');
        
        const [dbs] = await conn.execute('SHOW DATABASES');
        console.log('\nAvailable databases:');
        dbs.forEach(db => console.log('  -', db.Database));
        
        await conn.end();
    } catch (e) {
        console.log('❌ Connection failed:', e.message);
        console.log('\nPlease check:');
        console.log('1. Is MySQL Workbench currently connected?');
        console.log('2. What username/password do you use in MySQL Workbench?');
    }
}

checkDatabases();
