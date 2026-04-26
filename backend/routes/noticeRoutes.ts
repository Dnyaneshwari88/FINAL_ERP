
import express from 'express';
import { addNotice, getNotices, deleteNotice, downloadNotice, upload } from '../controller/noticeController';

const router = express.Router();

// Get all notices
router.get('/', getNotices);

// Add new notice with file upload
router.post('/add', upload.single('file'), addNotice);

// Download notice file
router.get('/download/:filename', downloadNotice);

// Delete notice
router.delete('/:id', deleteNotice);

export default router;
