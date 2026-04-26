import pool from './config/db';

const checkAllPurchaseTables = async () => {
    try {
        console.log('Searching for all tables with "purchase" in the name...\n');

        const [tables] = await pool.query("SHOW TABLES");
        const allTables = (tables as any[]).map(t => Object.values(t)[0]);

        console.log('All tables in database:');
        console.log(allTables.join(', '));
        console.log('\n');

        const purchaseTables = allTables.filter((name: string) =>
            name.toLowerCase().includes('purchase')
        );

        if (purchaseTables.length === 0) {
            console.log('❌ No tables found with "purchase" in the name!');
        } else {
            console.log(`Found ${purchaseTables.length} table(s) with "purchase":`);

            for (const tableName of purchaseTables) {
                console.log(`\n--- Table: ${tableName} ---`);
                const [count] = await pool.query(`SELECT COUNT(*) as count FROM ${tableName}`);
                console.log(`Records: ${(count as any)[0].count}`);

                const [rows] = await pool.query(`SELECT * FROM ${tableName} LIMIT 5`);
                if ((rows as any[]).length > 0) {
                    console.table(rows);
                }
            }
        }

    } catch (error: any) {
        console.error('Error:', error.message);
    } finally {
        process.exit();
    }
};

checkAllPurchaseTables();
