import express from 'express';
import {
    getAllHostels,
    getHostelById,
    createHostel,
    updateHostel,
    deleteHostel
} from '../controller/hostel';
import { verifyToken } from '../common/authMiddleware';

const router = express.Router();

console.log('Hostel routes loaded');
router.get('/ping', (req, res) => res.send('pong-hostel'));
router.get('/list', getAllHostels);        // public - used for dropdowns
router.get('/', verifyToken, getAllHostels);
router.get('/:id', verifyToken, getHostelById);
router.post('/', verifyToken, createHostel);
router.put('/:id', verifyToken, updateHostel);
router.delete('/:id', verifyToken, deleteHostel);

export default router;
