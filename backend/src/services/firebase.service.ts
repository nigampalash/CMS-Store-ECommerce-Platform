import * as admin from 'firebase-admin';

let isInitialized = false;

try {
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
    isInitialized = true;
    console.log('Firebase Admin initialized successfully');
  } else {
    console.log('Firebase credentials missing. Push notifications will run in Mock Mode.');
  }
} catch (e: any) {
  console.warn('Firebase initialization bypassed. Running in Mock Mode:', e.message);
}

export class FirebaseService {
  /**
   * Dispatches push notification to user devices
   */
  static async sendPushNotification(deviceToken: string, title: string, body: string): Promise<void> {
    if (!isInitialized) {
      console.log(`[FIREBASE MOCK] Dispatching notification to Token [${deviceToken}]: Title="${title}", Body="${body}"`);
      return;
    }

    try {
      await admin.messaging().send({
        token: deviceToken,
        notification: {
          title,
          body
        }
      });
      console.log(`[FIREBASE] Push notification sent to token successfully.`);
    } catch (error: any) {
      console.error('Failed to send push notification via Firebase:', error.message);
    }
  }
}
