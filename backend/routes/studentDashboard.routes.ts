import express from 'express';
import multer from 'multer';
import path from 'path';
import { getStudentDashboardStats, addStudent, removeStudent, getStudentProfile, updateStudentProfile } from '../controller/studentDashboard';

const router = express.Router();

// Configure multer for profile pictures
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/profile-pictures/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'profile-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

router.get('/dashboard', getStudentDashboardStats);
router.post('/add', addStudent);
router.delete('/remove/:id', removeStudent);
router.get('/profile/:id', getStudentProfile);
router.put('/profile/:id', upload.single('profilePicture'), updateStudentProfile);

export default router;
