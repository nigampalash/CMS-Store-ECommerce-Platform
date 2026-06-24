import { Router } from 'express';
import { ProductController } from '../controllers/product.controller';
import { authenticateToken, requireRole, Role } from '../middleware/auth';

const router = Router();

router.get('/', ProductController.getProducts);
router.get('/categories', ProductController.getCategories);
router.get('/:id', ProductController.getProductById);

// Admin-specific operations
router.post('/', authenticateToken, requireRole([Role.SUPER_ADMIN]), ProductController.createProduct);
router.put('/:id', authenticateToken, requireRole([Role.SUPER_ADMIN, Role.CAMPUS_ADMIN]), ProductController.updateProduct);
router.delete('/:id', authenticateToken, requireRole([Role.SUPER_ADMIN]), ProductController.deleteProduct);

export default router;
