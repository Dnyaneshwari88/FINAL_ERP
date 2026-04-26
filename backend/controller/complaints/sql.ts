
export const CREATE_COMPLAINT = `
    INSERT INTO complaints (room_no, apply_date, student_name, complaint_type, subject, description, attachment, status) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`;

export const GET_ALL_COMPLAINTS = `
    SELECT * FROM complaints ORDER BY created_at DESC
`;

export const UPDATE_COMPLAINT_STATUS = `
    UPDATE complaints SET status = ? WHERE complaint_id = ?
`;

export const DELETE_COMPLAINT = `
    DELETE FROM complaints WHERE complaint_id = ?
`;

export const GET_COMPLAINT_STATS = `
    SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'Resolved' THEN 1 ELSE 0 END) as resolved,
        SUM(CASE WHEN status != 'Resolved' THEN 1 ELSE 0 END) as open
    FROM complaints
`;
