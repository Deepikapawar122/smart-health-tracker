import React, { useState, useEffect } from "react";
import { db, auth } from "./firebase";
import {
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot
} from "firebase/firestore";

import { Card, CardHeader, CardContent, Typography, Box, Paper } from "@mui/material";

const moods = [
  { emoji: "😢", value: "sad", score: 1 },
  { emoji: "😐", value: "neutral", score: 2 },
  { emoji: "🙂", value: "okay", score: 3 },
  { emoji: "😊", value: "happy", score: 4 },
  { emoji: "😄", value: "very_happy", score: 5 }
];

export default function MoodTracker() {
  const [userMood, setUserMood] = useState("");
  const [moodHistory, setMoodHistory] = useState([]);
  const [insights, setInsights] = useState([]);

  // -------------------------------
  // Fetch Mood History
  // -------------------------------
  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const q = query(
      collection(db, "healthData", user.uid, "mood"),
      orderBy("timestamp", "desc")
    );

    const unsub = onSnapshot(q, (snap) => {
      const arr = [];
      snap.forEach((doc) => arr.push(doc.data()));
      setMoodHistory(arr);
      setUserMood(arr[0]?.mood || "");
      generateInsights(arr);
    });

    return () => unsub();
  }, []);

  // -------------------------------
  // Save Mood
  // -------------------------------
  async function saveMood(mood) {
    const user = auth.currentUser;
    if (!user) return;

    await addDoc(collection(db, "healthData", user.uid, "mood"), {
      mood,
      date: new Date().toISOString().slice(0, 10),
      timestamp: Date.now()
    });

    setUserMood(mood);
  }

  // -------------------------------
  // Generate Weekly Insights
  // -------------------------------
  function generateInsights(history) {
    if (history.length === 0) return;

    const last7 = history.slice(0, 7); // most recent 7 days
    const scored = last7.map((m) => moods.find((x) => x.value === m.mood)?.score || 3);

    let newInsights = [];

    // 👉 Mood improvement detection
    let improvements = 0;
    for (let i = 0; i < scored.length - 1; i++) {
      if (scored[i] > scored[i + 1]) improvements++;
    }
    if (improvements > 0)
      newInsights.push(`💚 Your mood improved on ${improvements} day(s) this week! Keep going!`);

    // 👉 Stress detection
    const sadDays = last7.filter((m) => m.mood === "sad").length;
    if (sadDays >= 3)
      newInsights.push("⚠️ You’ve felt sad for several days. Try relaxation, music, or a walk.");

    // 👉 Consistency
    const happyDays = last7.filter((m) => m.mood === "happy" || m.mood === "very_happy").length;
    if (happyDays >= 4)
      newInsights.push("🌟 Great job! You maintained a positive mood most of the week!");

    // 👉 Neutral / mixed moods
    if (newInsights.length === 0)
      newInsights.push("🙂 Your mood has been steady. Keep tracking to see your progress!");

    setInsights(newInsights);
  }

  return (
    <Card sx={{ borderRadius: 3 }}>
      <CardHeader
        title="😃 Mood Tracker"
        sx={{ background: "linear-gradient(45deg,#ff6b6b,#ff8e53)", color: "white" }}
      />

      <CardContent>
        {/* Mood selection */}
        <Typography variant="h6" sx={{ textAlign: "center", mb: 2 }}>
          How are you feeling today?
        </Typography>

        <Box sx={{ display: "flex", justifyContent: "center", gap: 3 }}>
          {moods.map((m) => (
            <Box
              key={m.value}
              onClick={() => saveMood(m.value)}
              sx={{
                fontSize: 36,
                cursor: "pointer",
                padding: "8px",
                borderRadius: "12px",
                background: userMood === m.value ? "#d1fae5" : "#f1f5f9",
                border: userMood === m.value ? "2px solid #10b981" : "2px solid transparent",
                transition: "0.2s"
              }}
            >
              {m.emoji}
            </Box>
          ))}
        </Box>

        {userMood && (
          <Typography sx={{ mt: 2, textAlign: "center", color: "#10b981" }}>
            Today's Mood: <strong>{userMood.replace("_", " ")}</strong>
          </Typography>
        )}

        {/* Insights */}
        {insights.length > 0 && (
          <Paper sx={{ mt: 3, p: 2, background: "#fef9c3" }}>
            <Typography variant="h6" sx={{ mb: 1 }}>
              🌟 Weekly Mood Insights
            </Typography>

            {insights.map((tip, i) => (
              <Typography key={i} sx={{ mb: 1 }}>
                • {tip}
              </Typography>
            ))}
          </Paper>
        )}

        {/* Recent moods */}
        {moodHistory.length > 1 && (
          <Box sx={{ mt: 3 }}>
            <Typography variant="subtitle1">Recent Moods:</Typography>
            <Box sx={{ display: "flex", gap: 1, mt: 1, flexWrap: "wrap" }}>
              {moodHistory.slice(0, 7).map((m, i) => (
                <Box
                  key={i}
                  sx={{
                    padding: "6px 10px",
                    borderRadius: "8px",
                    background: "#e5e7eb",
                    fontSize: 14
                  }}
                >
                  {m.date}: {m.mood}
                </Box>
              ))}
            </Box>
          </Box>
        )}
      </CardContent>
    </Card>
  );
}
