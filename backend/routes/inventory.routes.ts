import express from 'express';
import {
    getAllInventoryItems,
    getInventoryItemById,
    createInventoryItem,
    updateInventoryItem,
    deleteInventoryItem
} from '../controller/inventory';
import { verifyToken, requireRole } from '../common/authMiddleware';

const router = express.Router();

router.get('/ping', (req, res) => res.json({ message: 'pong-inventory' }));
router.get('/', verifyToken, getAllInventoryItems);
router.get('/:id', verifyToken, getInventoryItemById);
router.post('/', verifyToken, createInventoryItem);
router.put('/:id', verifyToken, updateInventoryItem);
router.delete('/:id', verifyToken, deleteInventoryItem);

export default router;
