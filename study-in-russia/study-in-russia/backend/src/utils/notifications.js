let admin;

const initFirebase = () => {
  if (!admin && process.env.FIREBASE_PROJECT_ID) {
    try {
      admin = require('firebase-admin');
      if (!admin.apps.length) {
        admin.initializeApp({
          credential: admin.credential.cert({
            projectId: process.env.FIREBASE_PROJECT_ID,
            privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
            clientEmail: process.env.FIREBASE_CLIENT_EMAIL
          })
        });
      }
    } catch (err) {
      console.error('Firebase init error:', err.message);
    }
  }
  return admin;
};

/**
 * Send push notification to a single user
 */
const sendPushNotification = async (fcmToken, title, body, data = {}) => {
  const firebaseAdmin = initFirebase();
  if (!firebaseAdmin || !fcmToken) return;

  try {
    await firebaseAdmin.messaging().send({
      token: fcmToken,
      notification: { title, body },
      data: { ...data, click_action: 'FLUTTER_NOTIFICATION_CLICK' },
      android: { priority: 'high' },
      apns: { payload: { aps: { sound: 'default', badge: 1 } } }
    });
  } catch (error) {
    console.error('Push notification error:', error.message);
  }
};

/**
 * Send notification to multiple users
 */
const sendMulticastNotification = async (fcmTokens, title, body, data = {}) => {
  const firebaseAdmin = initFirebase();
  if (!firebaseAdmin || !fcmTokens?.length) return;

  const validTokens = fcmTokens.filter(t => t);
  if (!validTokens.length) return;

  try {
    await firebaseAdmin.messaging().sendMulticast({
      tokens: validTokens,
      notification: { title, body },
      data,
      android: { priority: 'high' }
    });
  } catch (error) {
    console.error('Multicast notification error:', error.message);
  }
};

module.exports = { sendPushNotification, sendMulticastNotification };
