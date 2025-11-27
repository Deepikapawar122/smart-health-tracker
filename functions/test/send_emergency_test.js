/**
 * Simple test script for the functions emulator.
 *
 * Usage (PowerShell):
 *  $env:FIRESTORE_EMULATOR_HOST = "localhost:8080" ; $env:GCLOUD_PROJECT = "demo-project" ; node test/send_emergency_test.js
 *
 * Requirements: start the Firebase emulator with functions & firestore:
 *  firebase emulators:start --only functions,firestore
 */

const admin = require('firebase-admin');

const PROJECT_ID = process.env.GCLOUD_PROJECT || 'demo-project';

admin.initializeApp({ projectId: PROJECT_ID });
const db = admin.firestore();

async function run() {
  console.log('Creating test emergency alert document...');
  const docRef = await db.collection('emergencyAlerts').add({
    uid: 'test-user',
    userName: 'Test User',
    userEmail: 'test@example.com',
    emergencyContact: 'Test Contact',
    contactPhone: '+15550000000',
    timestamp: admin.firestore.FieldValue.serverTimestamp(),
    location: 'Emulator Location',
    message: 'Test emergency from emulator'
  });

  const alertId = docRef.id;
  console.log('Alert created with id:', alertId);

  // Poll for sentNotifications record created by the function
  const start = Date.now();
  const TIMEOUT = 15000;

  while (Date.now() - start < TIMEOUT) {
    const snaps = await db.collection('sentNotifications').where('alertId', '==', alertId).get();
    if (!snaps.empty) {
      console.log('Found sentNotifications record(s):');
      snaps.forEach(s => console.log(s.id, s.data()));
      process.exit(0);
    }
    await new Promise(r => setTimeout(r, 1000));
  }

  console.error('Timed out waiting for sentNotifications record. Make sure the functions emulator is running.');
  process.exit(1);
}

run().catch(err => { console.error(err); process.exit(1); });
