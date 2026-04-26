
import pool from './config/db';

const verifyStudents = async () => {
    try {
        console.log('--- Verifying Student Data ---');

        // 1. Check DB directly
        const [rows]: any = await pool.query('SELECT * FROM students');
        console.log(`DB Row Count: ${rows.length}`);
        if (rows.length > 0) {
            console.log('First student record:', rows[0]);
        } else {
            console.log('No students found in DB table.');
        }

        // 2. Simulate Controller Logic
        const [students]: any = await pool.query('SELECT * FROM students ORDER BY created_at DESC');
        console.log(`Controller Query Result Count: ${students.length}`);

        // 3. Check for any specific column mapping issues
        // The frontend expects: id, name, student_id, department, year, address, contact, email
        if (students.length > 0) {
            const s = students[0];
            const missingKeys = [];
            if (!s.id) missingKeys.push('id');
            if (!s.name) missingKeys.push('name');
            if (!s.student_id) missingKeys.push('student_id');

            if (missingKeys.length > 0) {
                console.error('❌ Missing expected keys in DB result:', missingKeys);
            } else {
                console.log('✅ Keys look correct for frontend consumption.');
            }
        }

    } catch (error) {
        console.error('Error verifying students:', error);
    } finally {
        process.exit();
    }
};

verifyStudents();
