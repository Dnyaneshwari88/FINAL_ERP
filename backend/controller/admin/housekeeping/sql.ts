export const GET_ALL_HOUSEKEEPING_RECORDS = `SELECT * FROM housekeeping_feedback ORDER BY created_at DESC`;

export const CREATE_HOUSEKEEPING_RECORD = `INSERT INTO housekeeping_feedback (student_name, hostel_name, roll_no, room_no, rating, description, attachment) VALUES (?, ?, ?, ?, ?, ?, ?)`;

export const DELETE_HOUSEKEEPING_RECORD = `DELETE FROM housekeeping_feedback WHERE id = ?`;
