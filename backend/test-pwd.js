const mysql = require('mysql2/promise');

async function testPasswords() {
    const passwords = ['', 'root', 'password', 'admin', '123456', 'mysql'];
    
    for (const pwd of passwords) {
        try {
            const conn = await mysql.createConnection({
                host: 'localhost',
                user: 'root',
                password: pwd
            });
            
            const [dbs] = await conn.execute('SHOW DATABASES');
            const pwdDisplay = pwd || '(empty)';
            console.log('SUCCESS with password: ' + pwdDisplay);
            console.log('Available databases:', dbs.map(d => d.Database).join(', '));
            await conn.end();
            return pwd;
        } catch (e) {
            const pwdDisplay = pwd || '(empty)';
            console.log('Failed with password ' + pwdDisplay + ': ' + e.code);
        }
    }
    console.log('None of the common passwords worked.');
}

testPasswords();
