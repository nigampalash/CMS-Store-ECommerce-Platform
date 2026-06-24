import { Router } from 'express';
import { InventoryController } from '../controllers/inventory.controller';
import { authenticateToken, requireRole, Role } from '../middleware/auth';

const router = Router();

router.post('/adjust', authenticateToken, requireRole([Role.SUPER_ADMIN, Role.CAMPUS_ADMIN]), InventoryController.adjustStock);
router.get('/logs', authenticateToken, requireRole([Role.SUPER_ADMIN, Role.CAMPUS_ADMIN]), InventoryController.getInventoryLogs);

export default router;
