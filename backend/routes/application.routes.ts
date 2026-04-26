import express from 'express';
import { 
  submitApplication, 
  getApplications, 
  getApplicationById,
  updateApplicationStatus,
  getMyApplication,
  updateApplication,
  allocateHostel,
  deleteApplication
} from '../controller/application.controller';

const router = express.Router();

router.post('/', submitApplication);
router.get('/my-application', getMyApplication);
router.get('/', getApplications);
router.get('/:id', getApplicationById);
router.put('/:id', updateApplication);
router.put('/:id/status', updateApplicationStatus);
router.post('/:id/allocate', allocateHostel);
router.delete('/:id', deleteApplication);

export default router;
