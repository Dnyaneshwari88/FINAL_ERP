const mysql = require('mysql2/promise');

async function deleteBoysData() {
  try {
    const conn = await mysql.createConnection({
      host: 'nutra-meagor.e.aivencloud.com',
      port: 22420,
      user: 'avnadmin',
      password: 'YOUR_AIVEN_PASSWORD',
      database: 'mmcoe',
      ssl: { rejectUnauthorized: false }
    });

    console.log('✅ Connected to database');

    const [result] = await conn.execute('DELETE FROM boys_applications');
    console.log(`✅ Deleted ${result.affectedRows} row(s) from boys_applications`);

    await conn.end();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

deleteBoysData();
