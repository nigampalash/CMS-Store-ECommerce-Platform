import Razorpay from 'razorpay';
import * as crypto from 'crypto';

const keyId = process.env.RAZORPAY_KEY_ID || 'dummy_razor_id';
const keySecret = process.env.RAZORPAY_KEY_SECRET || 'dummy_razor_secret';

// Instantiate Razorpay only if valid keys are provided
const razorpay = keyId !== 'dummy_razor_id' ? new Razorpay({
  key_id: keyId,
  key_secret: keySecret
}) : null;

export class RazorpayService {
  /**
   * Creates a Razorpay Order
   * @param amount Amount in INR
   * @param receiptId Unique receipt transaction ID
   */
  static async createOrder(amount: number, receiptId: string): Promise<{
    id: string;
    amount: number;
    currency: string;
    receipt: string;
    status: string;
  }> {
    if (!razorpay) {
      console.log(`[RAZORPAY MOCK] Creating mock order for receipt: ${receiptId}, amount: ₹${amount}`);
      return {
        id: `order_mock_${Math.random().toString(36).substring(2, 9)}`,
        amount: Math.round(amount * 100),
        currency: 'INR',
        receipt: receiptId,
        status: 'created'
      };
    }

    try {
      const order = await razorpay.orders.create({
        amount: Math.round(amount * 100), // convert to paise
        currency: 'INR',
        receipt: receiptId
      });
      return {
        id: order.id,
        amount: Number(order.amount),
        currency: order.currency,
        receipt: order.receipt as string,
        status: order.status
      };
    } catch (error: any) {
      console.error('Error creating order in Razorpay:', error.message);
      throw new Error(`Razorpay Order creation failed: ${error.message}`);
    }
  }

  /**
   * Verifies Razorpay Payment Signature
   */
  static verifySignature(orderId: string, paymentId: string, signature: string): boolean {
    if (keyId === 'dummy_razor_id') {
      console.log('[RAZORPAY MOCK] Payment signature verification bypassed.');
      return true;
    }

    try {
      const body = orderId + '|' + paymentId;
      const expectedSignature = crypto
        .createHmac('sha256', keySecret)
        .update(body.toString())
        .digest('hex');

      return expectedSignature === signature;
    } catch (error) {
      console.error('Signature verification error:', error);
      return false;
    }
  }
}
