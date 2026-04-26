// backend/scripts/createTestUsers.ts
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import config from 'config';
import { v4 as uuidv4 } from 'uuid';

interface DbConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
}

interface Role {
  id: string;
  name: string;
  description: string;
}

async function createTestUsers() {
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

    // Get roles from database
    console.log('🔄 Fetching roles from database...');
    const [roles] = await connection.execute('SELECT * FROM roles');
    console.log('Available roles:', roles);

    if ((roles as any[]).length === 0) {
      console.log('❌ No roles found! Please create roles first.');
      await connection.end();
      return;
    }

    // Map role names to IDs (adjust based on your roles table)
    const roleMap: any = {};
    (roles as any[]).forEach((role: any) => {
      roleMap[role.name.toLowerCase()] = role.id;
    });

    console.log('Role mapping:', roleMap);

    console.log('\n📋 Creating test users with roles: Admin, Rector, Student\n');
    
    // Create test users for Admin, Rector, Student
    const testUsers = [
      {
        email: 'admin@hostel.com',
        password: 'admin123',
        full_name: 'Admin User',
        role: 'admin' // Matches the 'Admin' role in roles table
      },
      {
        email: 'rector@hostel.com',
        password: 'rector123',
        full_name: 'Rector User',
        role: 'rector' // Matches the 'Rector' role in roles table
      },
      {
        email: 'student@hostel.com',
        password: 'student123',
        full_name: 'Student User',
        role: 'student' // Matches the 'Student' role in roles table
      }
    ];

    console.log('\n🔄 Creating test users...\n');

    for (const user of testUsers) {
      try {
        // Check if user already exists
        const [existing] = await connection.execute(
          'SELECT * FROM users WHERE email = ?',
          [user.email]
        );

        if ((existing as any[]).length > 0) {
          console.log(`⚠️  User ${user.email} already exists, skipping...`);
          continue;
        }

        // Get role_id
        const roleId = roleMap[user.role];
        if (!roleId) {
          console.log(`❌ Role '${user.role}' not found for ${user.email}, skipping...`);
          continue;
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(user.password, 10);

        // Insert user
        await connection.execute(
          `INSERT INTO users (id, email, password, role_id, full_name, is_active)
           VALUES (?, ?, ?, ?, ?, 1)`,
          [uuidv4(), user.email, hashedPassword, roleId, user.full_name]
        );

        console.log(`✅ Created: ${user.email} / ${user.password} (Role: ${user.role})`);
      } catch (err) {
        console.log(`❌ Failed to create ${user.email}:`, err);
      }
    }

    await connection.end();

    console.log('\n🎉 Setup completed!\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('TEST CREDENTIALS:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    testUsers.forEach(user => {
      console.log(`${user.email} / ${user.password}`);
    });
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

createTestUsers();