
export const CREATE_FEEDBACK = `
    INSERT INTO housekeeping_feedback (student_name, hostel_name, roll_no, room_no, rating, description, attachment) 
    VALUES (?, ?, ?, ?, ?, ?, ?)
`;

export const GET_ALL_FEEDBACKS = `
    SELECT * FROM housekeeping_feedback ORDER BY created_at DESC
`;

export const GET_FEEDBACK_BY_STUDENT = `
    SELECT * FROM housekeeping_feedback WHERE roll_no = ? ORDER BY created_at DESC
`;
