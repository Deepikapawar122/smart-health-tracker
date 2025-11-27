# Cloud Functions for SmartHealthTracker

This folder contains a Firebase Cloud Function that reacts to new `emergencyAlerts` documents and sends an SMS via Twilio (if configured). It also records notification attempts to `sentNotifications` so tests and emulators can verify behaviour without sending real SMS.

Setup
1. Install deps:

   npm install

2. Local testing with the Firebase Emulator:

   - Start emulator (run from repository root):

     firebase emulators:start --only functions,firestore

   - In a separate shell configure env so the test script and functions talk to the emulator:

     # PowerShell example
     $env:FIRESTORE_EMULATOR_HOST = 'localhost:8080'; $env:GCLOUD_PROJECT='demo-project'; npm run test-emulator

   The test script will create an `emergencyAlerts` doc; the function (running in the emulator) should create a `sentNotifications` record.

3. Deploying to production

   - Set Twilio credentials (recommended via `firebase functions:config:set`):

     firebase functions:config:set twilio.sid="YOUR_SID" twilio.token="YOUR_AUTH_TOKEN" twilio.from="+1XXXXXXXXXX"

   - Deploy functions:

     firebase deploy --only functions

Notes
- If Twilio credentials are not configured when the function runs, the function will not attempt to send a real SMS and will instead write a `sentNotifications` record containing `result.reason = 'twilio-not-configured-or-no-recipient'`.
- The function will first look for a per-user emergency contact document at `userEmergencyContacts/{uid}` and fall back to fields inside the `emergencyAlerts` doc.

The function also attempts to send FCM push notifications to registered device tokens. It looks for tokens in the following order:

1. `userEmergencyContacts/{uid}.fcmTokens` (array)
2. `users/{uid}.fcmTokens` (array)
3. `deviceTokens` collection documents where `phone` equals the emergency contact phone (documents should contain a `tokens` array)

Registering device tokens (example client snippet)

 - When a user signs into the web app, obtain an FCM token on the client and store it so the functions can find it. Example (React + Firebase v9):

```javascript
// client-side snippet (example) — runs after obtaining permission for notifications
import { getMessaging, getToken } from 'firebase/messaging';
import { db } from './firebase';
import { setDoc, doc } from 'firebase/firestore';

const messaging = getMessaging();
const token = await getToken(messaging, { vapidKey: '<YOUR_VAPID_KEY>' });
// Option A: Save token on the user's emergency contact doc
await setDoc(doc(db, 'userEmergencyContacts', uid), { fcmTokens: [token] }, { merge: true });

// Option B: Save token in a deviceTokens collection by phone
await setDoc(doc(db, 'deviceTokens', phone.replace(/[^0-9]/g, '')), { phone, tokens: [token] }, { merge: true });
```

Notes on privacy

 - Only register tokens for users who have explicitly opted-in to receive push notifications. Store and use tokens securely and allow users to revoke tokens (delete from Firestore) when they log out or disable notifications.
