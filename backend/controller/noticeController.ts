
import { Request, Response } from 'express';
import pool from '../config/db';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Configure Multer for file upload
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = 'uploads/notices';
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

export const upload = multer({ storage: storage });

// Add Notice
export const addNotice = async (req: Request, res: Response) => {
    try {
        const { reference_id, date, title, description } = req.body;
        const file_path = req.file ? req.file.path : null;

        if (!title) {
            return res.status(400).json({ message: 'Title is required' });
        }

        const query = `
      INSERT INTO notices (reference_id, date, title, description, file_path)
      VALUES (?, ?, ?, ?, ?)
    `;

        await pool.query(query, [reference_id, date, title, description, file_path]);

        res.status(201).json({ message: 'Notice added successfully' });
    } catch (error) {
        console.error('Error adding notice:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get All Notices
export const getNotices = async (req: Request, res: Response) => {
    try {
        const [rows] = await pool.query('SELECT * FROM notices ORDER BY created_at DESC');
        res.json(rows);
    } catch (error) {
        console.error('Error fetching notices:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Download Notice File
export const downloadNotice = async (req: Request, res: Response) => {
    try {
        const { filename } = req.params;
        const filePath = path.join(__dirname, '../../uploads/notices', filename); // Adjust path relative to controller being in /backend/controller

        if (fs.existsSync(filePath)) {
            res.download(filePath);
        } else {
            res.status(404).json({ message: 'File not found' });
        }
    } catch (error) {
        console.error('Error downloading file:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Delete Notice
export const deleteNotice = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        await pool.query('DELETE FROM notices WHERE id = ?', [id]);
        res.json({ message: 'Notice deleted successfully' });
    } catch (error) {
        console.error('Error deleting notice:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
