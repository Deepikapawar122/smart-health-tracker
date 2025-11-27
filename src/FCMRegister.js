import React, { useState } from 'react';
import { Button, Box, Typography, Alert } from '@mui/material';
import { getMessaging, getToken } from 'firebase/messaging';
import { auth, db, default as firebaseApp } from './firebase';
import { doc, updateDoc, arrayUnion, setDoc } from 'firebase/firestore';

export default function FCMRegister() {
  const [status, setStatus] = useState('');

  const handleRegister = async () => {
    try {
      const user = auth.currentUser;
      if (!user) {
        setStatus('Please sign in to register for push notifications.');
        return;
      }

      if (!('Notification' in window)) {
        setStatus('This browser does not support notifications.');
        return;
      }

      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        setStatus('Notification permission denied.');
        return;
      }

      const vapidKey = process.env.REACT_APP_VAPID_KEY || '';
      if (!vapidKey) {
        setStatus('VAPID key not configured. Set REACT_APP_VAPID_KEY in your environment.');
        return;
      }

      const messaging = getMessaging(firebaseApp);
      const token = await getToken(messaging, { vapidKey });
      if (!token) {
        setStatus('Failed to obtain FCM token.');
        return;
      }

      // Try to update userEmergencyContacts/{uid} with arrayUnion
      const contactRef = doc(db, 'userEmergencyContacts', user.uid);
      try {
        await updateDoc(contactRef, { fcmTokens: arrayUnion(token) });
      } catch (err) {
        // If update fails because doc doesn't exist, create it
        await setDoc(contactRef, { fcmTokens: [token], savedAt: new Date() }, { merge: true });
      }

      setStatus('Push notifications enabled — token saved.');
    } catch (err) {
      console.error('FCM registration error', err);
      setStatus('Error registering for notifications: ' + (err.message || err));
    }
  };

  return (
    <Box>
      <Button variant="contained" onClick={handleRegister} sx={{textTransform:'none'}}>
        🔔 Enable Push Notifications
      </Button>
      {status && (
        <Box sx={{mt:1}}>
          <Alert severity={status.startsWith('Error') || status.includes('denied') ? 'error' : 'success'}>
            <Typography variant="body2">{status}</Typography>
          </Alert>
        </Box>
      )}
    </Box>
  );
}
