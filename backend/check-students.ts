import pool from './config/db';

async function checkStudents() {
    try {
        const [rows]: any = await pool.query('SELECT * FROM students');
        console.log('Students:', rows);
    } catch (error) {
        console.error('Error fetching students:', error);
    }
}

checkStudents();
