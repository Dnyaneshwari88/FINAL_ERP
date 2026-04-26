import pool from './config/db';

const seedStudents = async () => {
    try {
        const studentsData = [
            { name: 'Rahul Mishra', student_id: '101', contact: '27628722', email: 's@gmail.com' },
            { name: 'Natasha Singhania', student_id: '102', contact: '2762872', email: 'd@gmail.com' },
            { name: 'Kiara Deshmukh', student_id: '103', contact: '27628722', email: 'p@gmail.com' },
            { name: 'Ritvik Malhotra', student_id: '104', contact: '27628722', email: 'x@gmail.com' },
            { name: 'Adarsh Singh', student_id: '105', contact: '28722872', email: 'y@gmail.com' }
        ];

        for (const student of studentsData) {
            await pool.query(
                'INSERT IGNORE INTO students (name, student_id, contact, email) VALUES (?, ?, ?, ?)',
                [student.name, student.student_id, student.contact, student.email]
            );
        }
        console.log('✅ Students seeded successfully');
    } catch (error) {
        console.error('❌ Error seeding students:', error);
    } finally {
        process.exit();
    }
};

seedStudents();
