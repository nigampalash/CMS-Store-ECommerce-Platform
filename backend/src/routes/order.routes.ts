import { Router } from 'express';
import { OrderController } from '../controllers/order.controller';
import { authenticateToken, requireRole, Role } from '../middleware/auth';

const router = Router();

router.post('/', authenticateToken, OrderController.createOrder);
router.post('/verify', authenticateToken, OrderController.verifyPayment);
router.get('/my-orders', authenticateToken, OrderController.getMyOrders);
router.get('/:id', authenticateToken, OrderController.getOrderById);

// Admin-specific status controllers
router.get('/', authenticateToken, requireRole([Role.SUPER_ADMIN, Role.CAMPUS_ADMIN]), OrderController.getAllOrders);
router.put('/:id/status', authenticateToken, requireRole([Role.SUPER_ADMIN, Role.CAMPUS_ADMIN]), OrderController.updateOrderStatus);

export default router;
