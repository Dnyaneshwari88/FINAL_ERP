import pool from './config/db';

async function fixSchema() {
    try {
        console.log('Attempting to add father_contact column...');
        await pool.query('ALTER TABLE students ADD COLUMN father_contact VARCHAR(255)');
        console.log('✅ Column father_contact added successfully');
    } catch (error: any) {
        if (error.code === 'ER_DUP_FIELDNAME') {
            console.log('ℹ️ Column father_contact already exists');
        } else {
            console.error('❌ Error adding column:', error);
        }
    }
}

fixSchema();
