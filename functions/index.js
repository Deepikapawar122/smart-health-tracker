const functions = require('firebase-functions');
const admin = require('firebase-admin');

admin.initializeApp();

// Prefer environment variables (local emulator) but fall back to functions config when deployed
const TWILIO_SID = process.env.TWILIO_ACCOUNT_SID || (functions.config().twilio && functions.config().twilio.sid);
const TWILIO_TOKEN = process.env.TWILIO_AUTH_TOKEN || (functions.config().twilio && functions.config().twilio.token);
const TWILIO_FROM = process.env.TWILIO_FROM || (functions.config().twilio && functions.config().twilio.from);

let twilioClient = null;
if (TWILIO_SID && TWILIO_TOKEN) {
  const Twilio = require('twilio');
  twilioClient = Twilio(TWILIO_SID, TWILIO_TOKEN);
}

exports.onEmergencyAlertCreate = functions.firestore
  .document('emergencyAlerts/{docId}')
  .onCreate(async (snap, context) => {
    const alert = snap.data();
    const alertId = context.params.docId;
    const uid = alert.uid;

    let toPhone = alert.contactPhone || null;
    let contactName = alert.emergencyContact || null;

    try {
      const db = admin.firestore();

      // Try stored emergency contact document `userEmergencyContacts/{uid}`
      if (!toPhone && uid) {
        const contactDoc = await db.doc(`userEmergencyContacts/${uid}`).get();
        if (contactDoc.exists) {
          const c = contactDoc.data();
          toPhone = toPhone || c.phone || c.contactPhone || null;
          contactName = contactName || c.name || null;
        }
      }

      // Fallback: try `users/{uid}` for phone field
      if (!toPhone && uid) {
        const userDoc = await db.doc(`users/${uid}`).get();
        if (userDoc.exists) {
          const u = userDoc.data();
          toPhone = toPhone || u.phone || u.phoneNumber || null;
          contactName = contactName || u.displayName || null;
        }
      }

      const messageBody = `Emergency Alert for ${alert.userName || 'user'}: ${alert.message || ''}` + (alert.location ? ` Location: ${alert.location}` : '');

      let result = { sent: false, reason: 'no-action' };
      if (twilioClient && TWILIO_FROM && toPhone) {
        // Send SMS via Twilio
        const sms = await twilioClient.messages.create({
          body: messageBody,
          from: TWILIO_FROM,
          to: toPhone
        });
        result = { sent: true, sid: sms.sid };
        functions.logger.log('Twilio SMS sent', { to: toPhone, sid: sms.sid });
      } else {
        // Not configured to send — keep a record so tests can assert behavior
        result = { sent: false, reason: 'twilio-not-configured-or-no-recipient', toPhone };
        functions.logger.warn('Twilio not configured or no recipient; notification recorded only.', result);
      }

      // Attempt to send FCM push notifications to any registered device tokens.
      // Strategy: look for `fcmTokens` on `userEmergencyContacts/{uid}`, then `users/{uid}`,
      // then a `deviceTokens` collection matched by phone number.
      let fcmResult = { sent: false, reason: 'no-tokens' };
      try {
        const tokens = [];
        if (uid) {
          const contactDoc = await db.doc(`userEmergencyContacts/${uid}`).get();
          if (contactDoc.exists) {
            const c = contactDoc.data();
            if (Array.isArray(c.fcmTokens)) tokens.push(...c.fcmTokens);
          }
        }
        if (tokens.length === 0 && uid) {
          const userDoc = await db.doc(`users/${uid}`).get();
          if (userDoc.exists) {
            const u = userDoc.data();
            if (Array.isArray(u.fcmTokens)) tokens.push(...u.fcmTokens);
          }
        }
        if (tokens.length === 0 && toPhone) {
          const tokenQuery = await db.collection('deviceTokens').where('phone', '==', toPhone).get();
          tokenQuery.forEach(d => {
            const dt = d.data();
            if (Array.isArray(dt.tokens)) tokens.push(...dt.tokens);
          });
        }

        if (tokens.length > 0) {
          // Deduplicate and limit to 500 tokens per sendMulticast call
          const uniqueTokens = Array.from(new Set(tokens)).slice(0, 500);
          const payload = {
            tokens: uniqueTokens,
            notification: {
              title: `Emergency: ${alert.userName || 'User'}`,
              body: messageBody
            },
            data: {
              alertId,
              uid: uid || '',
              type: 'emergency'
            }
          };

          const messagingResult = await admin.messaging().sendMulticast({ tokens: uniqueTokens, notification: payload.notification, data: payload.data });
          fcmResult = { sent: true, successCount: messagingResult.successCount, failureCount: messagingResult.failureCount, responses: messagingResult.responses.map(r => ({ success: r.success })) };
          functions.logger.log('FCM multicast result', fcmResult);
        }
      } catch (fcmErr) {
        functions.logger.error('Error sending FCM', fcmErr);
        fcmResult = { sent: false, error: fcmErr.message };
      }

      // Record the notification attempt so tests/emulator can verify
      await db.collection('sentNotifications').add({
        alertId,
        uid,
        toPhone: toPhone || null,
        contactName: contactName || null,
        message: messageBody,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        result,
        fcmResult
      });

      return null;
    } catch (err) {
      functions.logger.error('Error processing emergency alert', err);
      try {
        await admin.firestore().collection('sentNotifications').add({
          alertId,
          uid,
          toPhone: toPhone || null,
          message: alert.message || '',
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          result: { sent: false, error: err.message }
        });
      } catch (e) {
        functions.logger.error('Failed to write sentNotifications record', e);
      }
      return null;
    }
  });
