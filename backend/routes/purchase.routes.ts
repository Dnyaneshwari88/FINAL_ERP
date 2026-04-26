import express from 'express';
import multer from 'multer';
import path from 'path';
import {
    createPurchase,
    getAllPurchases,
    getPurchaseById,
    updatePurchase,
    deletePurchase
} from '../controller/purchase';
import { verifyToken, requireRole } from '../common/authMiddleware';

const router = express.Router();

// Configure multer for invoice upload
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/invoices/');
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'invoice-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: function (req, file, cb) {
        const allowedTypes = /jpeg|jpg|png|pdf/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);

        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Only images and PDFs are allowed'));
        }
    }
});

// Routes
router.get('/ping', (req, res) => res.json({ message: 'pong' }));
router.get('/', verifyToken, getAllPurchases);
router.get('/:id', verifyToken, getPurchaseById);
router.post('/', verifyToken, upload.single('invoice'), createPurchase);
// For updates, we also allow file upload
router.put('/:id', verifyToken, upload.single('invoice'), updatePurchase);
router.delete('/:id', verifyToken, deletePurchase);

export default router;
