import pool from "../config/db";

const createHousekeepingFeedbackTable = async () => {
    const createTableQuery = `
    CREATE TABLE IF NOT EXISTS housekeeping_feedback (
      id INT AUTO_INCREMENT PRIMARY KEY,
      student_name VARCHAR(255) NOT NULL,
      hostel_name VARCHAR(255) NOT NULL,
      roll_no VARCHAR(50) NOT NULL,
      room_no VARCHAR(50) NOT NULL,
      rating INT NOT NULL,
      description TEXT,
      attachment VARCHAR(255),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;

    try {
        const connection = await pool.getConnection();
        await connection.query(createTableQuery);
        console.log("✅ housekeeping_feedback table checked/created successfully");
        connection.release();
        process.exit(0);
    } catch (error) {
        console.error("❌ Error creating housekeeping_feedback table:", error);
        process.exit(1);
    }
};

createHousekeepingFeedbackTable();
