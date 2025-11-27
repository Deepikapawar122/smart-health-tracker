// -------------------------------------------------------------
// FINAL Dashboard.js — 

import React, { useState, useEffect, useRef } from "react";
import { auth, db } from "./firebase";
import {
  collection,
  addDoc,
  query,
  where,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
  orderBy
} from "firebase/firestore";

import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Avatar,
  TextField,
  Grid,
  Card,
  CardContent,
  CardHeader,
  Snackbar,
  Alert,
  Box,
  IconButton,
  Container,
  Paper,
  Chip,
  Fab,
  Tabs,
  Tab
} from "@mui/material";
  
import { Line } from "react-chartjs-2";
import LogoutIcon from "@mui/icons-material/Logout";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import DirectionsRunIcon from "@mui/icons-material/DirectionsRun";
import NightlifeIcon from "@mui/icons-material/Nightlife";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import Brightness4Icon from "@mui/icons-material/Brightness4";
import Brightness7Icon from "@mui/icons-material/Brightness7";
import AddIcon from "@mui/icons-material/Add";

import {
  Chart,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip as ChartTooltip,
  Legend,
  BarElement
} from "chart.js";

import Achievements from "./Achievements";
import MoodTracker from "./MoodTracker";
import MedicationTracker from "./MedicationTracker.jsx";
import GoalTracker from "./GoalTracker";
import MentalWellnessHub from "./MentalWellnessHub";

Chart.register(CategoryScale, LinearScale, PointElement, LineElement, Title, ChartTooltip, Legend, BarElement);

// -------------------------------------------------------------
// UTILITY
// -------------------------------------------------------------
const hhmmFromDate = (d) => {
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
};

// -------------------------------------------------------
// MAIN COMPONENT
// -------------------------------------------------------------
export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [data, setData] = useState([]);
  const [meds, setMeds] = useState([]);
  const [form, setForm] = useState({
    steps: "",
    heartRate: "",
    sleepHours: "",
    date: new Date().toISOString().slice(0, 10),
    bloodPressure: "",
    bloodSugar: ""
  });
  const [editingEntry, setEditingEntry] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("darkMode") === "true"
  );
  const [activeTab, setActiveTab] = useState(0);

  // reminder snackbar
  const [reminderOpen, setReminderOpen] = useState(false);
  const [reminderText, setReminderText] = useState("");
  const lastReminderRef = useRef({}); // avoid repeated reminders in same minute

  // -------------------------------------------------------------
  // AUTH
  // -------------------------------------------------------------
  useEffect(() => {
    const unsub = auth.onAuthStateChanged((u) => {
      setUser(u);
      if (u) {
        fetchEntries(u.uid);
        fetchMedications(u.uid);
      } else {
        window.location.href = "/login";
      }
    });
    return () => unsub();
  }, []);

  // -------------------------------------------------------------
  // FETCH ENTRIES
  // -------------------------------------------------------------
  function fetchEntries(uid) {
    try {
      const q1 = query(
        collection(db, "healthData", uid, "entries"),
        orderBy("date", "desc")
      );

      const unsub1 = onSnapshot(q1, (snap) => {
        const arr = [];
        snap.forEach((d) => arr.push({ ...d.data(), id: d.id }));

        if (arr.length) {
          setData(arr);
        } else {
          // fallback top-level
          const q2 = query(collection(db, "healthData"), where("uid", "==", uid));
          const unsub2 = onSnapshot(q2, (snap2) => {
            const arr2 = [];
            snap2.forEach((d2) => arr2.push({ ...d2.data(), id: d2.id }));
            arr2.sort((a, b) => new Date(b.date) - new Date(a.date));
            setData(arr2);
          });
          return () => unsub2();
        }
      });

      return () => unsub1();
    } catch (err) {
      const q = query(collection(db, "healthData"), where("uid", "==", uid));
      return onSnapshot(q, (snap) => {
        const arr = [];
        snap.forEach((d) => arr.push({ ...d.data(), id: d.id }));
        arr.sort((a, b) => new Date(b.date) - new Date(a.date));
        setData(arr);
      });
    }
  }

  // -------------------------------------------------------------
  // FETCH MEDICATIONS
  // -------------------------------------------------------------
  function fetchMedications(uid) {
    const top = query(
      collection(db, "medications"),
      where("uid", "==", uid),
      orderBy("createdAt")
    );

    return onSnapshot(top, (snap) => {
      const arr = [];
      snap.forEach((d) => arr.push({ ...d.data(), id: d.id }));
      setMeds(arr);
    });
  }

  // -------------------------------------------------------------
  // ADD / UPDATE ENTRY
  // -------------------------------------------------------------
  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.steps || !form.heartRate || !form.sleepHours)
      return setError("Fill all fields");

    try {
      if (editingEntry) {
        await updateDoc(
          doc(db, "healthData", user.uid, "entries", editingEntry.id),
          { ...form, uid: user.uid }
        );
        setMessage("Entry updated!");
      } else {
        await addDoc(collection(db, "healthData", user.uid, "entries"), {
          ...form,
          uid: user.uid
        });
        setMessage("Entry added!");
      }

      setForm({
        steps: "",
        heartRate: "",
        sleepHours: "",
        date: new Date().toISOString().slice(0, 10),
        bloodPressure: "",
        bloodSugar: ""
      });
      setEditingEntry(null);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Error saving entry");
    }
  }

  // -------------------------------------------------------------
  // DELETE ENTRY
  // -------------------------------------------------------------
  async function handleDelete(id) {
    try {
      await deleteDoc(doc(db, "healthData", user.uid, "entries", id));
      setMessage("Entry deleted!");
    } catch (err) {
      console.error(err);
      setError("Error deleting entry");
    }
  }

  // -------------------------------------------------------------
  // DARK MODE
  // -------------------------------------------------------------
  const toggleDarkMode = () => {
    const m = !darkMode;
    setDarkMode(m);
    localStorage.setItem("darkMode", m);
  };

  // -------------------------------------------------------------
  // SMART SUGGESTIONS
  // -------------------------------------------------------------
  const suggestions = (() => {
    if (data.length === 0)
      return ["Start logging your data to get smart suggestions."];

    const latest = data[0];
    const out = [];

    const steps = Number(latest.steps) || 0;
    if (steps < 4000) out.push("Steps low — try a short walk.");
    else if (steps < 10000) out.push("Good steps — keep going!");
    else out.push("Great activity — excellent!");

    const hr = Number(latest.heartRate) || 0;
    if (hr < 60) out.push("Low heart rate — normal for athletes.");
    else if (hr <= 100) out.push("Normal heart rate.");
    else out.push("High heart rate — reduce stress.");

    const sl = Number(latest.sleepHours) || 0;
    if (sl < 6) out.push("Poor sleep — aim for 7–8 hours.");
    else if (sl <= 8) out.push("Good sleep.");
    else out.push("Long sleep — ensure it's restful.");

    return out;
  })();

  // -------------------------------------------------------------
  // MEDICATION REMINDERS — every 30s
  // -------------------------------------------------------------
  useEffect(() => {
    if (!user) return;

    if ("Notification" in window) {
      if (Notification.permission === "default") {
        Notification.requestPermission().catch(() => {});
      }
    }

    const check = () => {
      const now = new Date();
      const nowHM = hhmmFromDate(now);

      meds.forEach((m) => {
        const medTime = m.time || "";
        if (!medTime) return;

        const key = `${medTime}|${m.id}`;
        const last = lastReminderRef.current[key] || 0;
        const nowTs = Date.now();

        if (medTime === nowHM && nowTs - last > 60_000) {
          const txt = `Time to take ${m.name}`;
          setReminderText(txt);
          setReminderOpen(true);

          if ("Notification" in window && Notification.permission === "granted") {
            new Notification("Medication Reminder", {
              body: txt,
              icon: "/favicon.ico"
            });
          }

          lastReminderRef.current[key] = nowTs;
        }
      });
    };

    check();
    const id = setInterval(check, 30000);
    return () => clearInterval(id);
  }, [user, meds]);

  const handleReminderClose = () => setReminderOpen(false);

  // -------------------------------------------------------------
  // CHART DATA
  // -------------------------------------------------------------
  const labels = data.slice().reverse().slice(0, 14).map((d) =>
    new Date(d.date).toLocaleDateString()
  );

  const stepsArr = data
    .slice()
    .reverse()
    .slice(0, 14)
    .map((d) => Number(d.steps) || 0);

  const hrArr = data
    .slice()
    .reverse()
    .slice(0, 14)
    .map((d) => Number(d.heartRate) || 0);

  const sleepArr = data
    .slice()
    .reverse()
    .slice(0, 14)
    .map((d) => Number(d.sleepHours) || 0);

  const stepsChartData = {
    labels,
    datasets: [
      {
        label: "Steps",
        data: stepsArr,
        borderColor: "#6366f1",
        backgroundColor: "rgba(99,102,241,0.1)",
        tension: 0.4,
        fill: true
      }
    ]
  };

  const hrChartData = {
    labels,
    datasets: [
      {
        label: "Heart Rate",
        data: hrArr,
        borderColor: "#ef4444",
        backgroundColor: "rgba(239,68,68,0.15)",
        tension: 0.4
      }
    ]
  };

  const sleepChartData = {
    labels,
    datasets: [
      {
        label: "Sleep Hours",
        data: sleepArr,
        borderColor: "#10b981",
        backgroundColor: "rgba(16,185,129,0.15)",
        tension: 0.4
      }
    ]
  };

  const smallChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } }
  };

  // -------------------------------------------------------------
  // STAT CARD
  // -------------------------------------------------------------
  const StatCard = ({ icon: Icon, title, value, color, unit }) => (
    <Card
      sx={{
        p: 2,
        borderRadius: 2,
        borderLeft: `4px solid ${color}`,
        background: `${color}10`
      }}
    >
      <Box sx={{ display: "flex", gap: 2 }}>
        <Box sx={{ p: 1, bgcolor: `${color}25`, borderRadius: 2 }}>
          <Icon sx={{ color, fontSize: 28 }} />
        </Box>
        <Box>
          <Typography variant="body2">{title}</Typography>
          <Typography variant="h5">
            {value}
            {unit}
          </Typography>
        </Box>
      </Box>
    </Card>
  );

  // -------------------------------------------------------------
  // UI
  // -------------------------------------------------------------
  return (
    <Box sx={{ bgcolor: darkMode ? "#0a0e27" : "#f8fafc", minHeight: "100vh" }}>
      <AppBar
        position="sticky"
        sx={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}
      >
        <Toolbar sx={{ justifyContent: "space-between" }}>
          <Typography variant="h5" sx={{ fontWeight: 800 }}>
            ❤️ SmartHealth
          </Typography>

          <Box sx={{ display: "flex", gap: 1 }}>
            <IconButton color="inherit" onClick={toggleDarkMode}>
              {darkMode ? <Brightness7Icon /> : <Brightness4Icon />}
            </IconButton>

            <Avatar>{user?.displayName?.[0]}</Avatar>

            <Button
              color="inherit"
              onClick={() => auth.signOut()}
              startIcon={<LogoutIcon />}
            >
              Logout
            </Button>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Body */}
      <Box sx={{ p: 3 }}>
        <Container maxWidth="lg">
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>
            Welcome, {user?.displayName}! 👋
          </Typography>

          <Tabs
            value={activeTab}
            onChange={(e, v) => setActiveTab(v)}
            sx={{ mb: 2 }}
          >
            <Tab label="Overview" />
            <Tab label="Wellness & Workouts" />
          </Tabs>

          {/* ------------------------------------ */}
          {/* OVERVIEW TAB */}
          {/* ------------------------------------ */}
          {activeTab === 0 && (
            <>
              <Grid container spacing={2}>
                <Grid item xs={12} md={3}>
                  <StatCard
                    icon={DirectionsRunIcon}
                    title="Steps"
                    value={data[0]?.steps || 0}
                    color="#6366f1"
                  />
                </Grid>
                <Grid item xs={12} md={3}>
                  <StatCard
                    icon={FavoriteBorderIcon}
                    title="Heart Rate"
                    value={data[0]?.heartRate || 0}
                    unit=" bpm"
                    color="#ef4444"
                  />
                </Grid>
                <Grid item xs={12} md={3}>
                  <StatCard
                    icon={NightlifeIcon}
                    title="Sleep"
                    value={data[0]?.sleepHours || 0}
                    unit="h"
                    color="#10b981"
                  />
                </Grid>
                <Grid item xs={12} md={3}>
                  <StatCard
                    icon={TrendingUpIcon}
                    title="Streak"
                    value={data.length}
                    unit=" days"
                    color="#f59e0b"
                  />
                </Grid>
              </Grid>

              {/* Smart Suggestions */}
              <Paper sx={{ p: 3, mt: 3, bgcolor: "#fbbf24" }}>
                <Typography variant="h6">
                  💡 Smart Health Suggestions
                </Typography>
                {suggestions.map((s, i) => (
                  <Typography key={i} sx={{ mt: 1 }}>
                    • {s}
                  </Typography>
                ))}
              </Paper>

              {/* Form + Charts */}
              <Grid container spacing={3} sx={{ mt: 3 }}>
                {/* Form */}
                <Grid item xs={12} md={5}>
                  <Card>
                    <CardHeader title="Add Health Entry" />
                    <CardContent>
                      <form onSubmit={handleSubmit}>
                        <TextField
                          fullWidth
                          type="date"
                          label="Date"
                          value={form.date}
                          onChange={(e) =>
                            setForm({ ...form, date: e.target.value })
                          }
                          InputLabelProps={{ shrink: true }}
                          sx={{ mb: 2 }}
                        />

                        <TextField
                          fullWidth
                          label="Steps"
                          value={form.steps}
                          onChange={(e) =>
                            setForm({ ...form, steps: e.target.value })
                          }
                          sx={{ mb: 2 }}
                        />

                        <TextField
                          fullWidth
                          label="Heart Rate"
                          value={form.heartRate}
                          onChange={(e) =>
                            setForm({ ...form, heartRate: e.target.value })
                          }
                          sx={{ mb: 2 }}
                        />

                        <TextField
                          fullWidth
                          label="Sleep Hours"
                          value={form.sleepHours}
                          onChange={(e) =>
                            setForm({ ...form, sleepHours: e.target.value })
                          }
                          sx={{ mb: 2 }}
                        />

                        <Button variant="contained" type="submit" fullWidth>
                          {editingEntry ? "Update Entry" : "Add Entry"}
                        </Button>
                      </form>

                      {error && (
                        <Alert severity="error" sx={{ mt: 2 }}>
                          {error}
                        </Alert>
                      )}
                      {message && (
                        <Alert severity="success" sx={{ mt: 2 }}>
                          {message}
                        </Alert>
                      )}
                    </CardContent>
                  </Card>
                </Grid>

                {/* Charts */}
                <Grid item xs={12} md={7}>
                  <Card>
                    <CardHeader title="14-Day Trends" />
                    <CardContent>
                      <Typography variant="subtitle1">Steps</Typography>
                      <Box sx={{ height: 160 }}>
                        <Line
                          data={stepsChartData}
                          options={smallChartOptions}
                        />
                      </Box>

                      <Typography variant="subtitle1" sx={{ mt: 2 }}>
                        Heart Rate
                      </Typography>
                      <Box sx={{ height: 140 }}>
                        <Line data={hrChartData} options={smallChartOptions} />
                      </Box>

                      <Typography variant="subtitle1" sx={{ mt: 2 }}>
                        Sleep
                      </Typography>
                      <Box sx={{ height: 140 }}>
                        <Line
                          data={sleepChartData}
                          options={smallChartOptions}
                        />
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>

              {/* Recent entries */}
              <Grid container spacing={3} sx={{ mt: 3 }}>
                <Grid item xs={12} md={7}>
                  <Card>
                    <CardHeader title="Recent Entries" />
                    <CardContent>
                      {data.slice(0, 10).map((item) => (
                        <Box
                          key={item.id}
                          sx={{ p: 2, mb: 1, bgcolor: "#f1f5f9" }}
                        >
                          <Typography variant="subtitle2">
                            {new Date(item.date).toDateString()}
                          </Typography>

                          <Chip
                            label={`${item.steps} steps`}
                            sx={{ mr: 1 }}
                          />
                          <Chip
                            label={`${item.heartRate} bpm`}
                            sx={{ mr: 1 }}
                          />
                          <Chip
                            label={`${item.sleepHours}h`}
                            sx={{ mr: 1 }}
                          />

                          <IconButton
                            onClick={() => {
                              setForm(item);
                              setEditingEntry(item);
                            }}
                          >
                            <EditIcon />
                          </IconButton>

                          <IconButton
                            color="error"
                            onClick={() => handleDelete(item.id)}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Box>
                      ))}
                    </CardContent>
                  </Card>
                </Grid>

                <Grid item xs={12} md={5}>
                  <Achievements data={data} />
                </Grid>
              </Grid>

              {/* Mood + Goals */}
              <Grid container spacing={3} sx={{ mt: 3 }}>
                <Grid item xs={12} md={6}>
                  <MoodTracker />
                </Grid>
                <Grid item xs={12} md={6}>
                  <GoalTracker />
                </Grid>
              </Grid>
            </>
          )}

          {/* WELLNESS TAB */}
          {activeTab === 1 && (
            <Grid container spacing={3} sx={{ mt: 2 }}>
              <Grid item xs={12}>
                <MentalWellnessHub />
              </Grid>
            </Grid>
          )}

          {/* Medication Tracker */}
          <Grid container spacing={3} sx={{ mt: 4 }}>
            <Grid item xs={12}>
              <MedicationTracker />
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Floating Button */}
      <Fab
        color="primary"
        sx={{ position: "fixed", right: 32, bottom: 32 }}
        onClick={() => setEditingEntry(null)}
      >
        <AddIcon />
      </Fab>

      {/* Reminder snackbar */}
      <Snackbar
        open={reminderOpen}
        autoHideDuration={10000}
        onClose={handleReminderClose}
      >
        <Alert onClose={handleReminderClose} severity="info">
          {reminderText}
        </Alert>
      </Snackbar>

      {/* Success / Error snackbars */}
      <Snackbar
        open={!!error}
        autoHideDuration={4000}
        onClose={() => setError("")}
      >
        <Alert severity="error">{error}</Alert>
      </Snackbar>

      <Snackbar
        open={!!message}
        autoHideDuration={4000}
        onClose={() => setMessage("")}
      >
        <Alert severity="success">{message}</Alert>
      </Snackbar>
    </Box>
  );
}
