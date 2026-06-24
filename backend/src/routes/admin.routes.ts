import { Router } from 'express';
import { AdminController } from '../controllers/admin.controller';
import { authenticateToken, requireRole, Role } from '../middleware/auth';

const router = Router();

router.get('/dashboard', authenticateToken, requireRole([Role.SUPER_ADMIN, Role.CAMPUS_ADMIN]), AdminController.getDashboardStats);

export default router;
