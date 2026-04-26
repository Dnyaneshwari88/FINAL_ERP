import pool from './config/db';

const updateSchema = async () => {
  try {
    console.log('--- Updating Application Tables Schema ---');

    const addColumns = async (table: string) => {
      try {
        await pool.query(`ALTER TABLE ${table} ADD COLUMN allocated_hostel_id VARCHAR(36) NULL`);
        console.log(`✅ Added allocated_hostel_id to ${table}`);
      } catch (err: any) {
        if (err.code === 'ER_DUP_FIELDNAME') console.log(`ℹ️ allocated_hostel_id already exists in ${table}`);
        else throw err;
      }

      try {
        await pool.query(`ALTER TABLE ${table} ADD COLUMN allocated_room_id INT NULL`);
        console.log(`✅ Added allocated_room_id to ${table}`);
      } catch (err: any) {
        if (err.code === 'ER_DUP_FIELDNAME') console.log(`ℹ️ allocated_room_id already exists in ${table}`);
        else throw err;
      }
    };

    await addColumns('boys_applications');
    await addColumns('girls_applications');
    await addColumns('students');

    process.exit(0);
  } catch (error) {
    console.error('Error updating tables:', error);
    process.exit(1);
  }
};

updateSchema();
