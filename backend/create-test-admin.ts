import pool from './config/db';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

async function createAdminUser() {
    try {
        console.log('Fetching Admin role...');
        const [roles]: any = await pool.query("SELECT id FROM roles WHERE name LIKE '%admin%' OR id LIKE '%admin%' LIMIT 1");

        let roleId;
        if (roles.length > 0) {
            roleId = roles[0].id;
        } else {
            // Fallback: Check for any role if admin not found (just for testing)
            const [anyRole]: any = await pool.query('SELECT id FROM roles LIMIT 1');
            if (anyRole.length > 0) roleId = anyRole[0].id;
            else throw new Error('No roles found');
        }

        console.log('Using Role ID:', roleId);

        const email = 'testadmin@hostel.com';
        const password = 'password123';
        const hashedPassword = await bcrypt.hash(password, 10);
        const id = uuidv4();

        // Check if user exists
        const [existing]: any = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            console.log('Base test user already exists. Updating password...');
            await pool.query('UPDATE users SET password = ?, is_active = 1, role_id = ? WHERE email = ?', [hashedPassword, roleId, email]);
            console.log('✅ User updated');
        } else {
            console.log('Creating new user...');
            await pool.query(
                'INSERT INTO users (id, email, password, full_name, role_id, is_active) VALUES (?, ?, ?, ?, ?, ?)',
                [id, email, hashedPassword, 'Test Admin', roleId, 1]
            );
            console.log('✅ User created');
        }

        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

createAdminUser();
