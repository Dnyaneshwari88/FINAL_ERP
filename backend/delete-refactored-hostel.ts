import pool from './config/db';

const deleteRefactoredHostel = async () => {
    try {
        console.log('🧹 Removing "Hostel V2 Refactored"...');
        const [result]: any = await pool.query("DELETE FROM hostels WHERE name = 'Hostel V2 Refactored'");
        console.log(`✅ Deleted ${result.affectedRows} record(s).`);
        process.exit(0);
    } catch (error) {
        console.error('❌ Error cleaning up:', error);
        process.exit(1);
    }
};

deleteRefactoredHostel();
