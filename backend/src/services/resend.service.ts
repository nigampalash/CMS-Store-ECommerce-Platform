import { Resend } from 'resend';

const resendApiKey = process.env.RESEND_API_KEY || 'dummy_resend_key';
const resend = resendApiKey !== 'dummy_resend_key' ? new Resend(resendApiKey) : null;

export class ResendService {
  /**
   * Dispatches invoice emails to parents/students
   */
  static async sendInvoiceEmail(toEmail: string, orderData: {
    orderId: string;
    customerName: string;
    totalAmount: number;
    paymentMethod: string;
    deliveryType: string;
    items: { title: string; quantity: number; price: number; size?: string }[];
  }): Promise<void> {
    const { orderId, customerName, totalAmount, paymentMethod, deliveryType, items } = orderData;
    const itemsHtml = items.map(item => `
      <tr>
        <td style="padding: 8px; border-bottom: 1px solid #ddd;">${item.title} (${item.size || 'N/A'})</td>
        <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: center;">${item.quantity}</td>
        <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: right;">₹${item.price}</td>
      </tr>
    `).join('');

    const emailSubject = `CMS Store - Order Invoice #${orderId}`;
    const emailBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eaeaea;">
        <div style="background-color: #003E7E; color: white; padding: 15px; text-align: center; border-radius: 4px;">
          <h2 style="margin: 0;">CMS STORE</h2>
          <p style="margin: 5px 0 0 0;">Official City Montessori School Merch Portal</p>
        </div>
        <h3 style="color: #003E7E; margin-top: 20px;">Invoice & Confirmation</h3>
        <p>Dear <strong>${customerName}</strong>,</p>
        <p>Thank you for purchasing school merchandise from the CMS Store. Your order <strong>#${orderId}</strong> has been successfully placed.</p>
        
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <thead>
            <tr style="background-color: #f2f2f2;">
              <th style="padding: 8px; text-align: left;">Item Description</th>
              <th style="padding: 8px; text-align: center;">Qty</th>
              <th style="padding: 8px; text-align: right;">Price</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>

        <div style="text-align: right; font-size: 16px; margin: 20px 0;">
          <strong>Delivery Type:</strong> ${deliveryType}<br/>
          <strong>Payment Mode:</strong> ${paymentMethod}<br/>
          <strong style="color: #003E7E; font-size: 18px;">Grand Total: ₹${totalAmount}</strong>
        </div>

        <p style="font-size: 12px; color: #666; text-align: center; margin-top: 40px; border-top: 1px solid #eee; padding-top: 20px;">
          This is an automatically generated system invoice. For support, reach out to support@cmsstore.com.
        </p>
      </div>
    `;

    if (!resend) {
      console.log(`[RESEND MOCK] Dispatching invoice email to ${toEmail}. Subject: ${emailSubject}`);
      return;
    }

    try {
      await resend.emails.send({
        from: 'CMS Store <onboarding@resend.dev>',
        to: toEmail,
        subject: emailSubject,
        html: emailBody
      });
    } catch (error: any) {
      console.error('Failed to send invoice email via Resend:', error.message);
    }
  }

  /**
   * Dispatches welcome email upon registration
   */
  static async sendWelcomeEmail(toEmail: string, customerName: string): Promise<void> {
    if (!resend) {
      console.log(`[RESEND MOCK] Dispatching welcome email to ${toEmail}`);
      return;
    }

    try {
      await resend.emails.send({
        from: 'CMS Store <onboarding@resend.dev>',
        to: toEmail,
        subject: 'Welcome to CMS Store Lucknow!',
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px;">
            <h2 style="color: #003E7E;">Welcome to CMS Store, ${customerName}!</h2>
            <p>Your official parent/student account is active. You can now browse uniforms, books, stationery, and bottles, check fitting recommendations, and book trial counter slots.</p>
            <p>Regards,<br/>CMS Store Support Team</p>
          </div>
        `
      });
    } catch (error: any) {
      console.error('Failed to send welcome email via Resend:', error.message);
    }
  }
}
