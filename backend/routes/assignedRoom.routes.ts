import express from 'express';
import {
    getAssignedRooms,
    assignStudentToRoom,
    unassignStudent,
    getStudentRoomInfo,
    getMyRoomInfo
} from '../controller/assignedRoom';
import { verifyToken } from '../common/authMiddleware';

const router = express.Router();

// List all rooms with occupancy info (filterable by hostel, floor, room_number)
router.get('/', getAssignedRooms);

// Assign a student to the next available bed in a hostel (sequential)
router.post('/assign', assignStudentToRoom);

// Remove a student's room assignment
router.delete('/unassign/:student_id', unassignStudent);

// Get room info for the currently logged-in student (uses JWT email)
router.get('/student/me', verifyToken, getMyRoomInfo);

// Get room info for a specific student by DB id or roll number
router.get('/student/:studentId', getStudentRoomInfo);

export default router;
