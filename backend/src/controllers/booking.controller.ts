import { Response } from 'express';
import { prisma } from '../config/db';
const Role = {
  STUDENT: 'STUDENT',
  PARENT: 'PARENT',
  CAMPUS_ADMIN: 'CAMPUS_ADMIN',
  SUPER_ADMIN: 'SUPER_ADMIN'
};

export class BookingController {
  /**
   * Schedules a new measurement trial slot
   */
  static async createBooking(req: any, res: Response) {
    try {
      const parentId = req.user.id;
      const { studentName, campus, appointmentDate, appointmentTime, notes } = req.body;

      if (!studentName || !campus || !appointmentDate || !appointmentTime) {
        return res.status(400).json({ message: 'studentName, campus, appointmentDate, and appointmentTime are required' });
      }

      // Check if user is a parent or student
      const user = await prisma.user.findUnique({ where: { id: parentId } });
      if (!user || (user.role !== Role.PARENT && user.role !== Role.STUDENT)) {
        return res.status(403).json({ message: 'Only parent/student accounts can book trial appointments' });
      }

      const booking = await prisma.uniformTrialBooking.create({
        data: {
          parentId,
          studentName,
          campus,
          appointmentDate: new Date(appointmentDate),
          appointmentTime,
          status: BookingStatus.PENDING,
          notes: notes || null
        }
      });

      return res.status(201).json({
        message: 'Trial booking requested successfully',
        booking
      });
    } catch (error: any) {
      console.error('Create booking error:', error);
      return res.status(500).json({ message: 'Failed to create trial appointment', error: error.message });
    }
  }

  /**
   * Fetches booking history for current parent
   */
  static async getMyBookings(req: any, res: Response) {
    try {
      const parentId = req.user.id;
      const bookings = await prisma.uniformTrialBooking.findMany({
        where: { parentId },
        orderBy: { appointmentDate: 'asc' }
      });

      return res.status(200).json(bookings);
    } catch (error: any) {
      console.error('Fetch my bookings error:', error);
      return res.status(500).json({ message: 'Failed to fetch bookings', error: error.message });
    }
  }

  /**
   * Fetches all campus bookings (Super Admin & Campus Admin only)
   */
  static async getAllBookings(req: any, res: Response) {
    try {
      const userCampus = req.user.campus;
      const userRole = req.user.role;

      let bookings;
      // Campus admins only see trials booked for their specific campus
      if (userRole === Role.CAMPUS_ADMIN && userCampus) {
        bookings = await prisma.uniformTrialBooking.findMany({
          where: { campus: userCampus },
          include: { parent: { select: { name: true, email: true, phone: true } } },
          orderBy: { appointmentDate: 'asc' }
        });
      } else {
        // Super admin sees everything
        bookings = await prisma.uniformTrialBooking.findMany({
          include: { parent: { select: { name: true, email: true, phone: true } } },
          orderBy: { appointmentDate: 'asc' }
        });
      }

      return res.status(200).json(bookings);
    } catch (error: any) {
      console.error('Fetch all bookings error:', error);
      return res.status(500).json({ message: 'Failed to fetch booking sheets', error: error.message });
    }
  }

  /**
   * Approves, completes, or cancels trial bookings
   */
  static async updateBookingStatus(req: any, res: Response) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!status) {
        return res.status(400).json({ message: 'Status is required' });
      }

      const booking = await prisma.uniformTrialBooking.findUnique({ where: { id } });
      if (!booking) {
        return res.status(404).json({ message: 'Booking not found' });
      }

      const updatedBooking = await prisma.uniformTrialBooking.update({
        where: { id },
        data: { status: status as BookingStatus }
      });

      return res.status(200).json({
        message: 'Booking status updated successfully',
        booking: updatedBooking
      });
    } catch (error: any) {
      console.error('Update booking error:', error);
      return res.status(500).json({ message: 'Failed to update booking status', error: error.message });
    }
  }
}
