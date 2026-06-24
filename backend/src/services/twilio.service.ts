import twilio from 'twilio';

const accountSid = process.env.TWILIO_ACCOUNT_SID || 'dummy_twilio_sid';
const authToken = process.env.TWILIO_AUTH_TOKEN || 'dummy_twilio_token';
const fromNumber = process.env.TWILIO_FROM_NUMBER || '+1234567890';

const client = accountSid !== 'dummy_twilio_sid' ? twilio(accountSid, authToken) : null;

export class TwilioService {
  /**
   * Sends text SMS to parent/student phone
   */
  static async sendSms(toPhoneNumber: string, bodyText: string): Promise<void> {
    if (!client) {
      console.log(`[TWILIO MOCK] Dispatching SMS to ${toPhoneNumber}: "${bodyText}"`);
      return;
    }

    try {
      await client.messages.create({
        body: bodyText,
        from: fromNumber,
        to: toPhoneNumber
      });
      console.log(`[TWILIO] SMS successfully dispatched to ${toPhoneNumber}`);
    } catch (error: any) {
      console.error('Failed to send SMS via Twilio:', error.message);
    }
  }
}
