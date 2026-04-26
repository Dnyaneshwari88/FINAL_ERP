import pool from '../config/db';

async function addColumnIfNotExists(
    tableName: string,
    columnName: string,
    columnDef: string
): Promise<void> {
    try {
        const [cols]: any = await pool.query(
            `SELECT COLUMN_NAME
             FROM INFORMATION_SCHEMA.COLUMNS
             WHERE TABLE_SCHEMA = DATABASE()
               AND TABLE_NAME = ?
               AND COLUMN_NAME = ?`,
            [tableName, columnName]
        );
        if (cols.length === 0) {
            await pool.query(`ALTER TABLE \`${tableName}\` ADD COLUMN \`${columnName}\` ${columnDef}`);
            console.log(`[Migration] Added column '${columnName}' to '${tableName}'`);
        }
    } catch (err: any) {
        console.error(`[Migration] Error adding '${columnName}' to '${tableName}':`, err.message);
    }
}

export async function runMigrations(): Promise<void> {
    console.log('[Migration] Running DB migrations...');

    // students: ensure profile and contact columns exist
    await addColumnIfNotExists('students', 'father_contact', 'VARCHAR(255) NULL');
    await addColumnIfNotExists('students', 'profile_picture', 'VARCHAR(255) NULL');

    // room_allocations: add student_id (FK to students) and bed_number
    await addColumnIfNotExists('room_allocations', 'student_id', 'INT DEFAULT NULL');
    await addColumnIfNotExists('room_allocations', 'bed_number', 'INT DEFAULT NULL');

    // Try adding the FK constraint (ignore if already exists)
    try {
        const [constraints]: any = await pool.query(
            `SELECT CONSTRAINT_NAME
             FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
             WHERE TABLE_SCHEMA = DATABASE()
               AND TABLE_NAME = 'room_allocations'
               AND CONSTRAINT_NAME = 'fk_ra_student'`
        );
        if (constraints.length === 0) {
            await pool.query(
                `ALTER TABLE room_allocations
                 ADD CONSTRAINT fk_ra_student
                 FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE SET NULL`
            );
            console.log('[Migration] Added FK constraint fk_ra_student on room_allocations');
        }
    } catch (err: any) {
        // FK might fail if students table doesn't exist yet — safe to ignore
        console.warn('[Migration] Could not add FK constraint:', err.message);
    }

    console.log('[Migration] Done.');
}
