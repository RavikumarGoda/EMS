import { Router } from 'express';
import { getOrgTree } from '../controllers/organization.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);
router.get('/tree', getOrgTree);

export default router;
