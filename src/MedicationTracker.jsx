import React, { useState, useEffect } from 'react';
import { 
  Box, Card, CardHeader, CardContent, Typography, Button, TextField,
  Dialog, DialogTitle, DialogContent, Chip, IconButton, List, ListItem,
  Divider, Alert
} from '@mui/material';

import { auth, db } from "./firebase";
import { 
  collection, addDoc, query, where, onSnapshot, deleteDoc, doc 
} from "firebase/firestore";

import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import AccessTimeIcon from '@mui/icons-material/AccessTime';

export default function MedicationTracker() {

  const [user, setUser] = useState(null);
  const [medications, setMedications] = useState([]);
  const [todayMeds, setTodayMeds] = useState([]);
  const [missedMeds, setMissedMeds] = useState([]);
  const [showDialog, setShowDialog] = useState(false);

  const [formData, setFormData] = useState({
    name: '', dosage: '', time: '', frequency: ''
  });

  // Track today date
  const today = new Date().toISOString().slice(0, 10);


  // -------------------------
  // AUTH
  // -------------------------
  useEffect(() => {
    const unsub = auth.onAuthStateChanged(u => setUser(u));
    return () => unsub();
  }, []);


  // -------------------------
  // LOAD MEDICATIONS
  // -------------------------
  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, "medications"),
      where("uid", "==", user.uid)
    );

    onSnapshot(q, snapshot => {
      let arr = [];
      snapshot.forEach(doc => arr.push({ ...doc.data(), id: doc.id }));

      setMedications(arr);
      calculateTodaySchedule(arr);
      detectMissedMedications(arr);
      setupMedicationReminders(arr);
    });
  }, [user]);


  // -------------------------
  // 1️⃣ TODAY'S MEDICATION SCHEDULE
  // -------------------------
  function calculateTodaySchedule(meds) {
    const list = meds.map(m => ({
      ...m,
      status: "pending"
    }));
    setTodayMeds(list);
  }


  // -------------------------
  // 2️⃣ MISSED MEDICATION CHECK
  // -------------------------
  function detectMissedMedications(meds) {
    const now = new Date();

    const missed = meds.filter(m => {
      const [h, min] = m.time.split(":");
      const medTime = new Date();
      medTime.setHours(h, min);

      return medTime < now; // already passed
    });

    setMissedMeds(missed);
  }


  // -------------------------
  // 3️⃣ PUSH NOTIFICATIONS REMINDER
  // -------------------------
  function setupMedicationReminders(meds) {
    meds.forEach(med => {
      const [h, min] = med.time.split(":");
      const medTime = new Date();
      medTime.setHours(h, min - 5);  // 5 min before

      const now = new Date();
      const diff = medTime - now;

      if (diff > 0) {
        setTimeout(() => {
          sendLocalNotification(
            `💊 Reminder: ${med.name}`,
            `Time to take your medication (${med.dosage})`
          );
        }, diff);
      }
    });
  }

  // This triggers local browser notification (user must allow)
  function sendLocalNotification(title, body) {
    if (Notification.permission === "granted") {
      new Notification(title, { body });
    }
  }


  // -------------------------
  // ADD MEDICATION
  // -------------------------
  const handleAddMedication = async () => {
    if (!formData.name || !formData.dosage || !formData.time) {
      alert("Please fill all fields");
      return;
    }

    await addDoc(collection(db, "medications"), {
      uid: user.uid,
      name: formData.name,
      dosage: formData.dosage,
      time: formData.time,
      frequency: formData.frequency,
      createdAt: new Date()
    });

    setFormData({ name: '', dosage: '', time: '', frequency: '' });
    setShowDialog(false);
  };


  // -------------------------
  // DELETE MED
  // -------------------------
  const handleDeleteMedication = async (id) => {
    await deleteDoc(doc(db, "medications", id));
  };


  // -------------------------
  // LOG TAKEN
  // -------------------------
  const handleLogTaken = async (med) => {
    await addDoc(collection(db, "medicationLogs"), {
      uid: user.uid,
      medicationId: med.id,
      medicationName: med.name,
      takenAt: new Date().toISOString(),
      date: today
    });

    alert(`✔ Logged: ${med.name}`);
  };


  // -------------------------
  // RENDER UI
  // -------------------------
  return (
    <>
      <Card sx={{ mb: 3 }}>
        <CardHeader
          title="💊 Medication Tracker"
          action={
            <Button startIcon={<AddIcon />} onClick={() => setShowDialog(true)} size="small">
              Add Med
            </Button>
          }
          sx={{
            background: 'linear-gradient(135deg, #06b6d4, #3b82f6)',
            color: 'white'
          }}
        />

        <CardContent>

          {/* 🔥 MISSED MEDICATION ALERT */}
          {missedMeds.length > 0 && (
            <Alert severity="error" sx={{ mb: 2 }}>
              ⚠ You missed {missedMeds.length} medication(s) today!
            </Alert>
          )}

          {/* MEDICATION LIST */}
          {medications.length === 0 ? (
            <Typography sx={{ textAlign: "center", color: "text.secondary" }}>
              No medications yet. Add one!
            </Typography>
          ) : (
            <List sx={{ p: 0 }}>
              {medications.map((med, idx) => (
                <Box key={med.id}>
                  <ListItem
                    sx={{ display: "flex", justifyContent: "space-between", py: 1.5 }}
                  >
                    <Box sx={{ flex: 1 }}>
                      <Typography sx={{ fontWeight: 600 }}>{med.name}</Typography>

                      <Box sx={{ display: "flex", gap: 1, mt: 1 }}>
                        <Chip size="small" label={med.dosage} />
                        <Chip size="small" icon={<AccessTimeIcon />} label={med.time} />
                        {med.frequency && <Chip size="small" label={med.frequency} />}
                      </Box>
                    </Box>

                    <Box sx={{ display: "flex", gap: 1 }}>
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => handleLogTaken(med)}
                        startIcon={<CheckCircleIcon />}
                      >
                        Taken
                      </Button>

                      <IconButton color="error" onClick={() => handleDeleteMedication(med.id)}>
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </ListItem>

                  {idx < medications.length - 1 && <Divider />}
                </Box>
              ))}
            </List>
          )}
        </CardContent>
      </Card>


      {/* TODAY'S SCHEDULE */}
      <Card sx={{ mb: 3 }}>
        <CardHeader title="📅 Today's Medication Schedule" />

        <CardContent>
          {todayMeds.length === 0 ? (
            <Typography>No schedule today</Typography>
          ) : (
            todayMeds.map((m, i) => (
              <Typography key={i}>• {m.time} → {m.name} ({m.dosage})</Typography>
            ))
          )}
        </CardContent>
      </Card>


      {/* ADD MED POPUP */}
      <Dialog open={showDialog} onClose={() => setShowDialog(false)} fullWidth>
        <DialogTitle>Add Medication</DialogTitle>
        <DialogContent>

          <TextField
            fullWidth
            label="Medication Name"
            sx={{ mb: 2 }}
            value={formData.name}
            onChange={e => setFormData({ ...formData, name: e.target.value })}
          />

          <TextField
            fullWidth
            label="Dosage"
            sx={{ mb: 2 }}
            value={formData.dosage}
            onChange={e => setFormData({ ...formData, dosage: e.target.value })}
          />

          <TextField
            fullWidth
            label="Time"
            type="time"
            InputLabelProps={{ shrink: true }}
            sx={{ mb: 2 }}
            value={formData.time}
            onChange={e => setFormData({ ...formData, time: e.target.value })}
          />

          <TextField
            fullWidth
            label="Frequency"
            sx={{ mb: 2 }}
            value={formData.frequency}
            onChange={e => setFormData({ ...formData, frequency: e.target.value })}
          />

          <Button fullWidth variant="contained" onClick={handleAddMedication}>
            Add Medication
          </Button>

        </DialogContent>
      </Dialog>
    </>
  );
}
