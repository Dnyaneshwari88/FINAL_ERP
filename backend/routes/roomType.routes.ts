import express from 'express';
import { createRoomType, getRoomTypesByHostel, deleteRoomType, getRoomTypeById } from '../controller/roomType';

const router = express.Router();

router.post('/', createRoomType);
router.get('/hostel/:hostelId', getRoomTypesByHostel);
router.get('/:id', getRoomTypeById);
router.delete('/:id', deleteRoomType);

export default router;
