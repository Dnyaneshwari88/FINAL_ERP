import pool from './config/db';

const checkTable = async () => {
    try {
        const [rows]: any = await pool.query('DESCRIBE expenditure');
        console.log('Expenditure Table Schema:');
        console.log(JSON.stringify(rows, null, 2));
        process.exit(0);
    } catch (error) {
        if (error.code === 'ER_NO_SUCH_TABLE') {
            console.log('Expenditure table does not exist.');
        } else {
            console.error('❌ Error describing table:', error);
        }
        process.exit(1);
    }
};

checkTable();
