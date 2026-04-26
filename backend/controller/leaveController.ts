
import { Request, Response } from 'express';
import pool from '../config/db';

// Apply for Leave
export const applyLeave = async (req: Request, res: Response) => {
    try {
        const { student_id, from_date, to_date, reason } = req.body;

        if (!student_id || !from_date || !to_date || !reason) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        // Generate Leave ID (e.g., L101, L102)
        // For simplicity, we can use 'L' + timestamp or query count. 
        // Let's query count for sequential ID mock.
        const [countRows]: any = await pool.query('SELECT COUNT(*) as count FROM leaves');
        const nextId = countRows[0].count + 101;
        const leave_id = `L${nextId}`;

        const apply_date = new Date();

        const query = `
      INSERT INTO leaves (student_id, leave_id, apply_date, from_date, to_date, reason)
      VALUES (?, ?, ?, ?, ?, ?)
    `;

        await pool.query(query, [student_id, leave_id, apply_date, from_date, to_date, reason]);

        res.status(201).json({ message: 'Leave applied successfully', leave_id });
    } catch (error) {
        console.error('Error applying for leave:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get Student Leaves
export const getStudentLeaves = async (req: Request, res: Response) => {
    try {
        const { studentId } = req.params;
        const [rows] = await pool.query('SELECT * FROM leaves WHERE student_id = ? ORDER BY created_at DESC', [studentId]);
        res.json(rows);
    } catch (error) {
        console.error('Error fetching student leaves:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
