import { Router } from 'express';
import {
  getAllEmployees,
  getEmployee,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getReportees,
  assignManager,
} from '../controllers/employee.controller';
import { authenticate, authorize } from '../middleware/auth';
import { importCSV } from '../controllers/csv.controller';
import multer from 'multer';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

// All routes require authentication
router.use(authenticate);

router.get('/', getAllEmployees);
router.post('/', authorize('SUPER_ADMIN', 'HR_MANAGER'), createEmployee);
router.get('/:id', getEmployee);
router.put('/:id', updateEmployee);
router.delete('/:id', authorize('SUPER_ADMIN'), deleteEmployee);
router.get('/:id/reportees', getReportees);
router.patch('/:id/manager', authorize('SUPER_ADMIN', 'HR_MANAGER'), assignManager);
router.post('/import/csv', authorize('SUPER_ADMIN'), upload.single('file'), importCSV);

export default router;
