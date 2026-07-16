import { Router } from 'express';
import { getDashboardStats, getDepartmentDistribution, getMonthlyJoiners, getRoleDistribution } from '../controllers/dashboard.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);
router.get('/stats', getDashboardStats);
router.get('/department-distribution', getDepartmentDistribution);
router.get('/monthly-joiners', getMonthlyJoiners);
router.get('/role-distribution', getRoleDistribution);

export default router;
