import pool from './config/db';

const verifyTable = async () => {
    try {
        const [rows] = await pool.query("SHOW TABLES LIKE 'purchase_inventory'");
        if ((rows as any[]).length > 0) {
            console.log('✅ Table purchase_inventory EXISTS');
        } else {
            console.log('❌ Table purchase_inventory DOES NOT EXIST');
        }
    } catch (error) {
        console.error('Error verifying table:', error);
    } finally {
        process.exit();
    }
};

verifyTable();
