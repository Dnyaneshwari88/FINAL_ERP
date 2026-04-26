import pool from './config/db';

async function addColumn() {
    try {
        await pool.query('ALTER TABLE students ADD COLUMN father_contact VARCHAR(255)');
        console.log('Column father_contact added successfully');
    } catch (error) {
        console.error('Error adding column:', error);
    }
}

addColumn();
