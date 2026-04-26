
import pool from './config/db';

const checkTables = async () => {
    try {
        console.log('--- Checking Dashboard Dependencies ---');

        // 1. Check students
        try {
            await pool.query('SELECT 1 FROM students LIMIT 1');
            console.log('✅ table "students" exists');
        } catch (e: any) {
            console.error('❌ table "students" check failed:', e.message);
        }

        // 2. Check room_allocations
        try {
            await pool.query('SELECT 1 FROM room_allocations LIMIT 1');
            console.log('✅ table "room_allocations" exists');
        } catch (e: any) {
            console.error('❌ table "room_allocations" check failed:', e.message);
        }

        // 3. Check audit_records
        try {
            await pool.query('SELECT 1 FROM audit_records LIMIT 1');
            console.log('✅ table "audit_records" exists');
        } catch (e: any) {
            console.error('❌ table "audit_records" check failed:', e.message);
        }

    } catch (error) {
        console.error('Error in checkTables:', error);
    } finally {
        process.exit();
    }
};

checkTables();
