import React, { useState } from 'react';
import { 
  Box, Card, CardHeader, CardContent, Typography, Button, TextField, 
  Alert, Chip, Tooltip 
} from '@mui/material';
import { auth, db } from "./firebase";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import WarningIcon from '@mui/icons-material/Warning';
import PhoneIcon from '@mui/icons-material/Phone';

export default function HealthEmergencyAlert() {
  const [emergencyContact, setEmergencyContact] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [showAlert, setShowAlert] = useState(false);
  const user = auth.currentUser;

  const handleSOSClick = async () => {
    try {
      await addDoc(collection(db, "emergencyAlerts"), {
        uid: user?.uid,
        userName: user?.displayName,
        userEmail: user?.email,
        timestamp: serverTimestamp(),
        location: "Pending GPS",
        message: "🚨 EMERGENCY ALERT - User activated SOS",
        emergencyContact,
        contactPhone
      });

      setShowAlert(true);
      alert(
        '🚨 Emergency services notified!\n\n' +
        'Emergency Contact: ' + emergencyContact + 
        '\nPhone: ' + contactPhone
      );

      setTimeout(() => setShowAlert(false), 5000);

    } catch (err) {
      console.error("Error sending emergency alert:", err);
    }
  };

  // Save multiple contacts — FIXED
  const saveEmergencyContact = async () => {
    if (!emergencyContact || !contactPhone) {
      alert("⚠️ Please enter both name and phone number.");
      return;
    }

    try {
      if (user?.uid) {
        await addDoc(collection(db, "userEmergencyContacts"), {
          uid: user.uid,
          name: emergencyContact,
          phone: contactPhone,
          savedAt: serverTimestamp()
        });

        alert("✅ Emergency contact saved!");
        setEmergencyContact("");
        setContactPhone("");

      } else {
        alert("⚠️ Please sign in to save an emergency contact.");
      }
    } catch (err) {
      console.error("Error saving contact: ", err);
      alert("❌ Failed to save contact");
    }
  };

  const emergencyHelplines = [
    { country: 'India', ambulance: '102', police: '100', emergency: '112' },
    { country: 'USA', ambulance: '911', police: '911', emergency: '911' },
    { country: 'UK', ambulance: '999', police: '999', emergency: '999' },
    { country: 'EU', ambulance: '112', police: '112', emergency: '112' }
  ];

  return (
    <>
      <Card sx={{boxShadow: '0 12px 30px rgba(0,0,0,0.1)', borderRadius: 2, border: '2px solid #ef4444'}}>
        <CardHeader 
          title="🚨 Health Emergency Alert"
          sx={{background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', color:'white'}}
        />

        <CardContent>

          <Alert severity="warning" sx={{mb:2}}>
            ⚠️ This feature sends alerts to emergency contacts and helplines if you're in danger.
          </Alert>

          {showAlert && (
            <Alert severity="error" sx={{mb:2, animation: 'slideInUp 0.3s ease'}}>
              ✅ Emergency alert sent! Services are being contacted.
            </Alert>
          )}

          {/* Emergency Contact Save Form */}
          <Box sx={{mb:3}}>
            <Typography variant="subtitle2" sx={{fontWeight:600, mb:2}}>
              Emergency Setup
            </Typography>

            <TextField 
              fullWidth
              label="Emergency Contact Name"
              placeholder="Mom, Brother, etc."
              value={emergencyContact}
              onChange={(e) => setEmergencyContact(e.target.value)}
              sx={{mb:2}}
            />

            <TextField 
              fullWidth
              label="Emergency Contact Phone"
              placeholder="+1 (555) 000-0000"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              sx={{mb:2}}
            />

            <Button 
              fullWidth 
              variant="outlined"
              onClick={saveEmergencyContact}
            >
              Save Emergency Contact
            </Button>
          </Box>

          {/* SOS Button */}
          <Box sx={{mb:3, p:2, background: 'rgba(239,68,68,0.1)', borderRadius:1, textAlign:'center'}}>
            <Typography variant="body2" sx={{color:'text.secondary', mb:2}}>
              Tap the button below to activate SOS
            </Typography>

            <Button
              variant="contained"
              size="large"
              onClick={handleSOSClick}
              startIcon={<WarningIcon />}
              sx={{
                background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                fontSize: '1.2rem',
                fontWeight: '700',
                py: 2,
                animation: 'pulse 2s infinite',
                '&:active': {transform: 'scale(0.95)'}
              }}
            >
              🚨 SOS - EMERGENCY
            </Button>
          </Box>

          {/* Emergency Helplines */}
          <Typography variant="subtitle2" sx={{fontWeight:600, mb:2}}>
            📞 Emergency Helplines
          </Typography>

          <Box sx={{display:'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap:1.5}}>
            {emergencyHelplines.map((helpline) => (
              <Card key={helpline.country} sx={{p:1.5, background: 'rgba(0,0,0,0.02)'}}>
                <Typography variant="subtitle2" sx={{fontWeight:600, mb:1}}>
                  {helpline.country}
                </Typography>

                <Box sx={{display:'flex', gap:1, flexWrap:'wrap'}}>
                  <Tooltip title="Call Ambulance">
                    <Button 
                      size="small" 
                      variant="outlined"
                      startIcon={<PhoneIcon />}
                      onClick={() => window.location.href = `tel:${helpline.ambulance}`}
                    >
                      {helpline.ambulance}
                    </Button>
                  </Tooltip>

                  <Tooltip title="Call Police">
                    <Button 
                      size="small" 
                      variant="outlined"
                      onClick={() => window.location.href = `tel:${helpline.police}`}
                    >
                      {helpline.police}
                    </Button>
                  </Tooltip>
                </Box>
              </Card>
            ))}
          </Box>

          {/* Auto Heart Rate Alert */}
          <Box sx={{mt:3, p:2, background: 'rgba(0,0,0,0.02)', borderRadius:1}}>
            <Typography variant="subtitle2" sx={{fontWeight:600, mb:2}}>
              ❤️ Abnormal Heart Rate Detection
            </Typography>

            <Typography variant="body2" sx={{color:'text.secondary', mb:2}}>
              If your heart rate suddenly increases (&gt;120 bpm) or decreases (&lt;40 bpm),
              we will send an automatic alert to your emergency contact.
            </Typography>

            <Box sx={{display:'flex', gap:1}}>
              <Chip label="Auto-Alert: ON" variant="filled" sx={{background: '#10b981', color:'white'}} />
              <Chip label="Location Sharing: Available" variant="outlined" />
            </Box>
          </Box>

        </CardContent>
      </Card>

      <style>{`
        @keyframes pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7); }
          50% { box-shadow: 0 0 0 10px rgba(239, 68, 68, 0); }
        }
      `}</style>
    </>
  );
}
