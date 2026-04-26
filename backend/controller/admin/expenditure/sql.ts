export const GET_ALL_EXPENDITURE = `SELECT * FROM expenditure ORDER BY date DESC`;

export const CREATE_EXPENDITURE = `INSERT INTO expenditure (hostel_id, date, category, description, amount, vendor_name, payment_mode, bill, status, remarks) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

export const DELETE_EXPENDITURE = `DELETE FROM expenditure WHERE id = ?`;
