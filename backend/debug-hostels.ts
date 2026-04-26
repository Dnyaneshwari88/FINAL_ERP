
import pool from "./config/db";

async function checkHostels() {
    try {
        const [rows] = await pool.execute("SELECT * FROM hostels");
        console.log("Hostels:", rows);

        const [expenditureColumns] = await pool.execute("SHOW COLUMNS FROM expenditure");
        console.log("Expenditure Columns:", expenditureColumns);

    } catch (error) {
        console.error("Error:", error);
    } finally {
        process.exit();
    }
}

checkHostels();
