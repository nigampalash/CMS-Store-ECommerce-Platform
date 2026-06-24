import { Router } from 'express';
import { BookingController } from '../controllers/booking.controller';
import { authenticateToken, requireRole, Role } from '../middleware/auth';

const router = Router();

router.post('/', authenticateToken, BookingController.createBooking);
router.get('/my-bookings', authenticateToken, BookingController.getMyBookings);

// Admin-specific booking management
router.get('/', authenticateToken, requireRole([Role.SUPER_ADMIN, Role.CAMPUS_ADMIN]), BookingController.getAllBookings);
router.put('/:id/status', authenticateToken, requireRole([Role.SUPER_ADMIN, Role.CAMPUS_ADMIN]), BookingController.updateBookingStatus);

export default router;
