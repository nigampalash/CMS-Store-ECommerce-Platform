import { Response } from 'express';
import { prisma } from '../config/db';
const Role = {
  STUDENT: 'STUDENT',
  PARENT: 'PARENT',
  CAMPUS_ADMIN: 'CAMPUS_ADMIN',
  SUPER_ADMIN: 'SUPER_ADMIN'
};

const PaymentStatus = {
  PENDING: 'PENDING',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED'
};

export class AdminController {
  /**
   * Generates summary metrics, sales breakdowns, and charts datasets
   */
  static async getDashboardStats(req: any, res: Response) {
    try {
      const userRole = req.user.role;
      const userCampus = req.user.campus;

      // 1. Core counters filters based on Admin access scope
      const campusFilter: any = {};
      const orderFilter: any = { paymentStatus: PaymentStatus.COMPLETED };

      if (userRole === Role.CAMPUS_ADMIN && userCampus) {
        campusFilter.campus = userCampus;
        orderFilter.targetCampus = userCampus;
      }

      // Compute total completed sales
      const completedOrders = await prisma.order.findMany({
        where: orderFilter,
        select: { totalAmount: true }
      });
      const revenue = completedOrders.reduce((sum, order) => sum + order.totalAmount, 0);

      // Compute order quantities
      const ordersCount = await prisma.order.count({
        where: userRole === Role.CAMPUS_ADMIN && userCampus ? { targetCampus: userCampus } : {}
      });

      // Compute registered user base (only super admin views global users)
      const usersCount = userRole === Role.SUPER_ADMIN 
        ? await prisma.user.count({ where: { role: { in: [Role.STUDENT, Role.PARENT] } } })
        : 0;

      // Compute products count
      const productsCount = await prisma.product.count({
        where: campusFilter
      });

      // Compute low stock items (< 15 units)
      const lowStockCount = await prisma.product.count({
        where: {
          ...campusFilter,
          stock: { lte: 15 }
        }
      });

      // 2. Fetch sales charts timelines (past 6 months)
      // For mock simplicity, we construct monthly metrics from existing orders
      const salesQueryFilter = userRole === Role.CAMPUS_ADMIN && userCampus ? { targetCampus: userCampus } : {};
      const allOrdersForChart = await prisma.order.findMany({
        where: { ...salesQueryFilter, paymentStatus: PaymentStatus.COMPLETED },
        select: { createdAt: true, totalAmount: true }
      });

      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const monthlySalesMap: { [key: string]: { sales: number; orders: number } } = {};
      
      // Initialize past 6 months structure
      for (let i = 5; i >= 0; i--) {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        const mLabel = `${months[d.getMonth()]} ${d.getFullYear()}`;
        monthlySalesMap[mLabel] = { sales: 0, orders: 0 };
      }

      allOrdersForChart.forEach(ord => {
        const oDate = new Date(ord.createdAt);
        const oLabel = `${months[oDate.getMonth()]} ${oDate.getFullYear()}`;
        if (monthlySalesMap[oLabel] !== undefined) {
          monthlySalesMap[oLabel].sales += ord.totalAmount;
          monthlySalesMap[oLabel].orders += 1;
        }
      });

      const salesChartData = Object.keys(monthlySalesMap).map(key => ({
        month: key,
        sales: monthlySalesMap[key].sales,
        orders: monthlySalesMap[key].orders
      }));

      // 3. Campus breakdown (Completed orders grouped by campus)
      const campusSalesData: { name: string; value: number }[] = [];
      const campusList = [
        'Gomti Nagar Campus',
        'Station Road Campus',
        'Kanpur Road Campus',
        'Aliganj Campus',
        'Ayodhya Road Campus'
      ];

      for (const campusName of campusList) {
        const cOrders = await prisma.order.findMany({
          where: { targetCampus: campusName, paymentStatus: PaymentStatus.COMPLETED },
          select: { totalAmount: true }
        });
        const cTotal = cOrders.reduce((sum, o) => sum + o.totalAmount, 0);
        campusSalesData.push({ name: campusName, value: cTotal });
      }

      // 4. Fetch low stock listings
      const lowStockProducts = await prisma.product.findMany({
        where: { ...campusFilter, stock: { lte: 15 } },
        take: 5,
        orderBy: { stock: 'asc' }
      });

      // 5. Recent order transactions
      const recentOrders = await prisma.order.findMany({
        where: userRole === Role.CAMPUS_ADMIN && userCampus ? { targetCampus: userCampus } : {},
        take: 5,
        include: { user: { select: { name: true, email: true } } },
        orderBy: { createdAt: 'desc' }
      });

      return res.status(200).json({
        summary: {
          revenue,
          ordersCount,
          usersCount,
          productsCount,
          lowStockCount
        },
        charts: {
          salesChartData,
          campusSalesData
        },
        lowStockProducts,
        recentOrders
      });
    } catch (error: any) {
      console.error('Fetch dashboard stats error:', error);
      return res.status(500).json({ message: 'Failed to retrieve analytics', error: error.message });
    }
  }
}
