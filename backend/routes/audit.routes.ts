import express from 'express';
import multer from 'multer';
import path from 'path';
import * as auditController from '../controller/audit';
import { verifyToken, requireRole } from '../common/authMiddleware';

const router = express.Router();

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/audit-evidence/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'evidence-' + uniqueSuffix + path.extname(file.originalname));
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
router.post('/', verifyToken, requireRole('Admin'), upload.single('evidence'), auditController.createAuditRecord);
router.get('/', verifyToken, auditController.getAllAuditRecords);
router.get('/:id', verifyToken, auditController.getAuditRecordById);
router.delete('/:id', verifyToken, requireRole('Admin'), auditController.deleteAuditRecord);

export default router;