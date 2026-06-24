import { Response } from 'express';
import { prisma } from '../config/db';
import { RazorpayService } from '../services/razorpay.service';
import { ResendService } from '../services/resend.service';
import { TwilioService } from '../services/twilio.service';
import { Role } from '../middleware/auth';

const PaymentStatus = {
  PENDING: 'PENDING',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED'
};

const OrderStatus = {
  PLACED: 'PLACED',
  PROCESSING: 'PROCESSING',
  SHIPPED: 'SHIPPED',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED'
};

type DeliveryType = 'CAMPUS_PICKUP' | 'SHIPPING';
type OrderStatus = 'PLACED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

export class OrderController {
  /**
   * Submits a new shopping cart order
   */
  static async createOrder(req: any, res: Response) {
    try {
      const userId = req.user.id;
      const { items, paymentMethod, deliveryType, targetCampus, deliveryAddress } = req.body;

      if (!items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ message: 'Order items are required' });
      }

      if (deliveryType === 'CAMPUS_PICKUP' && !targetCampus) {
        return res.status(400).json({ message: 'Target campus is required for campus pickup' });
      }

      if (deliveryType === 'SHIPPING' && !deliveryAddress) {
        return res.status(400).json({ message: 'Delivery address is required for home shipping' });
      }

      let totalAmount = 0;
      const processedItems = [];

      // Validate products and stock availability
      for (const item of items) {
        const product = await prisma.product.findUnique({ where: { id: item.productId } });
        if (!product) {
          return res.status(404).json({ message: `Product with ID ${item.productId} not found` });
        }

        if (product.stock < item.quantity) {
          return res.status(400).json({ message: `Insufficient stock for product: ${product.title}` });
        }

        totalAmount += product.price * item.quantity;
        processedItems.push({
          productId: product.id,
          title: product.title,
          quantity: item.quantity,
          price: product.price,
          selectedSize: item.selectedSize || product.size
        });
      }

      // Apply flat ₹100 shipping fee if shipping method selected
      if (deliveryType === 'SHIPPING') {
        totalAmount += 100;
      }

      // Create Order in PENDING state
      const order = await prisma.order.create({
        data: {
          userId,
          totalAmount,
          paymentMethod: paymentMethod || 'COD',
          deliveryType: (deliveryType || 'CAMPUS_PICKUP') as DeliveryType,
          targetCampus: deliveryType === 'CAMPUS_PICKUP' ? targetCampus : null,
          deliveryAddress: deliveryType === 'SHIPPING' ? deliveryAddress : null,
          paymentStatus: PaymentStatus.PENDING,
          orderStatus: OrderStatus.PLACED,
          items: {
            create: processedItems.map(pi => ({
              productId: pi.productId,
              quantity: pi.quantity,
              price: pi.price,
              selectedSize: pi.selectedSize
            }))
          }
        },
        include: { items: true }
      });

      // Handle Online Razorpay Payment Flow
      if (paymentMethod === 'RAZORPAY') {
        try {
          const razorpayOrder = await RazorpayService.createOrder(totalAmount, order.id);
          
          const updatedOrder = await prisma.order.update({
            where: { id: order.id },
            data: { razorpayOrderId: razorpayOrder.id }
          });

          return res.status(201).json({
            message: 'Order created, awaiting payment',
            orderId: updatedOrder.id,
            razorpayOrderId: razorpayOrder.id,
            amount: razorpayOrder.amount,
            currency: razorpayOrder.currency
          });
        } catch (rzpErr: any) {
          console.error('Razorpay order integration failed:', rzpErr);
          // Rollback order
          await prisma.order.delete({ where: { id: order.id } });
          return res.status(500).json({ message: 'Online payment creation failed', error: rzpErr.message });
        }
      }

      // If Cash on Delivery, deduct stock immediately and complete checkout
      for (const pi of processedItems) {
        await prisma.product.update({
          where: { id: pi.productId },
          data: { stock: { decrement: pi.quantity } }
        });

        // Log sale in inventory adjustments
        await prisma.inventoryLog.create({
          data: {
            productId: pi.productId,
            campus: targetCampus || 'Main Warehouse',
            quantityChanged: -pi.quantity,
            type: 'SALE',
            adminId: userId // Customer acts as initiator for self checkout logs
          }
        }).catch(console.error);
      }

      // Send confirmation alerts asynchronously
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (user) {
        ResendService.sendInvoiceEmail(user.email, {
          orderId: order.id,
          customerName: user.name,
          totalAmount: order.totalAmount,
          paymentMethod: order.paymentMethod,
          deliveryType: order.deliveryType,
          items: processedItems
        }).catch(console.error);

        if (user.phone) {
          TwilioService.sendSms(user.phone, `CMS Store: Order #${order.id} placed successfully! Total Amount: ₹${totalAmount}. Status: Processing.`).catch(console.error);
        }
      }

      return res.status(201).json({
        message: 'Order placed successfully (Cash on Delivery)',
        orderId: order.id,
        order
      });
    } catch (error: any) {
      console.error('Order creation error:', error);
      return res.status(500).json({ message: 'Failed to create order', error: error.message });
    }
  }

  /**
   * Validates Razorpay signature and finalizes online payments
   */
  static async verifyPayment(req: any, res: Response) {
    try {
      const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

      if (!orderId || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
        return res.status(400).json({ message: 'All Razorpay credentials are required' });
      }

      const isValid = RazorpayService.verifySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);
      if (!isValid) {
        return res.status(400).json({ message: 'Invalid payment signature. Transaction verification failed.' });
      }

      const order = await prisma.order.findUnique({
        where: { id: orderId },
        include: { items: { include: { product: true } } }
      });

      if (!order) {
        return res.status(404).json({ message: 'Order not found' });
      }

      if (order.paymentStatus === PaymentStatus.COMPLETED) {
        return res.status(400).json({ message: 'Order payment is already finalized' });
      }

      // Update Order Status and reserve stock
      await prisma.$transaction(async (tx) => {
        await tx.order.update({
          where: { id: orderId },
          data: {
            paymentStatus: PaymentStatus.COMPLETED,
            razorpayPaymentId
          }
        });

        // Deduct inventory quantities
        for (const item of order.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { decrement: item.quantity } }
          });

          await tx.inventoryLog.create({
            data: {
              productId: item.productId,
              campus: order.targetCampus || 'Main Warehouse',
              quantityChanged: -item.quantity,
              type: 'SALE',
              adminId: order.userId
            }
          });
        }
      });

      // Fetch user profile and send email & SMS
      const user = await prisma.user.findUnique({ where: { id: order.userId } });
      if (user) {
        ResendService.sendInvoiceEmail(user.email, {
          orderId: order.id,
          customerName: user.name,
          totalAmount: order.totalAmount,
          paymentMethod: order.paymentMethod,
          deliveryType: order.deliveryType,
          items: order.items.map(item => ({
            title: item.product.title,
            quantity: item.quantity,
            price: item.price,
            size: item.selectedSize || undefined
          }))
        }).catch(console.error);

        if (user.phone) {
          TwilioService.sendSms(user.phone, `CMS Store: Payment Successful for Order #${order.id}! Total: ₹${order.totalAmount}. Your order is now processing.`).catch(console.error);
        }
      }

      return res.status(200).json({ message: 'Payment verified and order finalized successfully' });
    } catch (error: any) {
      console.error('Payment verification error:', error);
      return res.status(500).json({ message: 'Failed to verify payment', error: error.message });
    }
  }

  /**
   * Fetches order history for current logged-in student/parent
   */
  static async getMyOrders(req: any, res: Response) {
    try {
      const userId = req.user.id;
      const orders = await prisma.order.findMany({
        where: { userId },
        include: { items: { include: { product: true } } },
        orderBy: { createdAt: 'desc' }
      });

      return res.status(200).json(orders);
    } catch (error: any) {
      console.error('Fetch user orders error:', error);
      return res.status(500).json({ message: 'Failed to fetch order list', error: error.message });
    }
  }

  /**
   * Retrieves single order summary by ID
   */
  static async getOrderById(req: any, res: Response) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const userRole = req.user.role;

      const order = await prisma.order.findUnique({
        where: { id },
        include: {
          items: { include: { product: true } },
          user: { select: { name: true, email: true, phone: true } }
        }
      });

      if (!order) {
        return res.status(404).json({ message: 'Order not found' });
      }

      // Restrict customers from querying other users' orders
      if (userRole === 'STUDENT' || userRole === 'PARENT') {
        if (order.userId !== userId) {
          return res.status(403).json({ message: 'Unauthorized access to order details' });
        }
      }

      return res.status(200).json(order);
    } catch (error: any) {
      console.error('Fetch order by ID error:', error);
      return res.status(500).json({ message: 'Failed to fetch order summary', error: error.message });
    }
  }

  /**
   * Updates state variables (Placed -> Processing -> Packed -> Shipped -> Delivered)
   */
  static async updateOrderStatus(req: any, res: Response) {
    try {
      const { id } = req.params;
      const { orderStatus, trackingCode } = req.body;

      if (!orderStatus) {
        return res.status(400).json({ message: 'OrderStatus is required' });
      }

      const existingOrder = await prisma.order.findUnique({
        where: { id },
        include: { user: { select: { name: true, email: true, phone: true } } }
      });

      if (!existingOrder) {
        return res.status(404).json({ message: 'Order not found' });
      }

      const updatedOrder = await prisma.order.update({
        where: { id },
        data: {
          orderStatus: orderStatus as OrderStatus,
          trackingCode: trackingCode || existingOrder.trackingCode
        }
      });

      // Send status SMS updates
      if (existingOrder.user.phone) {
        const smsMessage = `CMS Store: Order #${id} status updated to ${orderStatus}. ${trackingCode ? 'Tracking Code: ' + trackingCode : ''}`;
        TwilioService.sendSms(existingOrder.user.phone, smsMessage).catch(console.error);
      }

      return res.status(200).json({ message: 'Order status updated successfully', order: updatedOrder });
    } catch (error: any) {
      console.error('Update order status error:', error);
      return res.status(500).json({ message: 'Failed to update order state', error: error.message });
    }
  }

  /**
   * Fetches all orders across all campuses (restricted by campus scopes for Campus Admins)
   */
  static async getAllOrders(req: any, res: Response) {
    try {
      const userCampus = req.user.campus;
      const userRole = req.user.role;

      let orders;
      if (userRole === Role.CAMPUS_ADMIN && userCampus) {
        orders = await prisma.order.findMany({
          where: { targetCampus: userCampus },
          include: { user: { select: { name: true, email: true, phone: true } } },
          orderBy: { createdAt: 'desc' }
        });
      } else {
        orders = await prisma.order.findMany({
          include: { user: { select: { name: true, email: true, phone: true } } },
          orderBy: { createdAt: 'desc' }
        });
      }

      return res.status(200).json(orders);
    } catch (error: any) {
      console.error('Fetch all orders error:', error);
      return res.status(500).json({ message: 'Failed to retrieve orders list', error: error.message });
    }
  }
}

