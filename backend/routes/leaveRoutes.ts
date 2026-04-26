
import express from 'express';
import { applyLeave, getStudentLeaves } from '../controller/leaveController';

const router = express.Router();

// Apply for leave
router.post('/apply', applyLeave);

// Get student leaves
router.get('/student/:studentId', getStudentLeaves);

export default router;
