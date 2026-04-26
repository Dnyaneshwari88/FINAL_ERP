
import mysql from 'mysql2/promise';
import config from 'config';

interface DbConfig {
    host: string;
    port: number;
    user: string;
    password: string;
    database: string;
}

async function createComplaintsTable() {
    let connection: mysql.Connection | null = null;

    try {
        console.log('🔄 Connecting to database...');

        const dbConfig: any = config.get('db');
        connection = await mysql.createConnection({
            host: dbConfig.host,
            port: dbConfig.port,
            user: dbConfig.user,
            password: dbConfig.password,
            database: dbConfig.database,
        });

        console.log('✅ Connected to database!');

        const createTableQuery = `
      CREATE TABLE IF NOT EXISTS complaints (
        complaint_id INT AUTO_INCREMENT PRIMARY KEY,
        room_no VARCHAR(20) NOT NULL,
        apply_date DATE NOT NULL,
        student_name VARCHAR(100) NOT NULL,
        complaint_type VARCHAR(50) NOT NULL,
        subject VARCHAR(150) NOT NULL,
        description TEXT NOT NULL,
        attachment VARCHAR(255), 
        status ENUM('Pending', 'In Progress', 'Resolved', 'Rejected') DEFAULT 'Pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      );
    `;

        console.log('🔄 Creating complaints table...');
        await connection.execute(createTableQuery);
        console.log('✅ Complaints table created successfully!');

    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

createComplaintsTable();
