
import pool from './config/db';

const debugDashboard = async () => {
    console.log('--- Debugging Dashboard Queries ---');

    // 1. Students Count
    try {
        console.log('1. Querying students count...');
        const [totalRows]: any = await pool.query('SELECT COUNT(*) as count FROM students');
        console.log('✅ Students count:', totalRows[0].count);
    } catch (e: any) {
        console.error('❌ Students count query failed:', e.message);
    }

    // 2. In Hostel Count (room_allocations)
    try {
        console.log('2. Querying room_allocations count...');
        const [inHostelRows]: any = await pool.query('SELECT COUNT(DISTINCT student_name) as count FROM room_allocations');
        console.log('✅ In Hostel count:', inHostelRows[0].count);
    } catch (e: any) {
        console.error('❌ room_allocations query failed:', e.message);
    }

    // 3. Students List
    try {
        console.log('3. Querying students list...');
        const [students]: any = await pool.query('SELECT * FROM students ORDER BY created_at DESC');
        console.log('✅ Students list count:', students.length);
    } catch (e: any) {
        console.error('❌ Students list query failed:', e.message);
    }

    // 4. Defaulters List (audit_records)
    try {
        console.log('4. Querying audit_records...');
        const [defaulterRows]: any = await pool.query(`
            SELECT student_name as name, student_id 
            FROM audit_records 
            GROUP BY student_name, student_id
            ORDER BY MAX(date_of_incident) DESC 
            LIMIT 10
        `);
        console.log('✅ Defaulters list count:', defaulterRows.length);
    } catch (e: any) {
        console.error('❌ Audit records query failed:', e.message);
    }

    process.exit();
};

debugDashboard();
