import React, { useState, useEffect } from 'react';
import { Box, Card, CardHeader, CardContent, Typography, Button, Grid, Chip, Rating, Dialog, DialogTitle, DialogContent, LinearProgress, Alert, Divider } from '@mui/material';
import { auth, db } from "./firebase";
import { collection, addDoc, query, where, onSnapshot, doc, serverTimestamp } from "firebase/firestore";
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import ThumbUpIcon from '@mui/icons-material/ThumbUp';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';

export default function MentalWellnessHub() {
  const [moodCheckIn, setMoodCheckIn] = useState(null);
  const [moodHistory, setMoodHistory] = useState([]);
  const [affirmation, setAffirmation] = useState('');
  const [selectedMeditation, setSelectedMeditation] = useState(null);
  const [showMeditationDialog, setShowMeditationDialog] = useState(false);
  const user = auth.currentUser;

  const affirmations = [
    "✨ You are capable of achieving amazing things",
    "💪 Every challenge is an opportunity to grow",
    "🌟 Your mental health matters as much as your physical health",
    "🧘 Peace comes from within. Find it today",
    "💖 You deserve happiness and peace",
    "🌈 Your journey is unique and beautiful",
    "🎯 Focus on what you can control",
    "⭐ You are stronger than you think",
    "🌱 Growth happens outside your comfort zone",
    "💫 Your mental wellness is a priority"
  ];

  const meditations = [
    {
      id: 1,
      title: "5-Minute Stress Relief",
      duration: "5 min",
      description: "Quick breathing exercise for instant calm",
      // Curated embeddable video
      videoUrl: "https://www.youtube.com/embed/inpok4MKVLM",
      difficulty: "Beginner",
      benefits: ["Stress relief", "Quick break"]
    },
    {
      id: 2,
      title: "10-Minute Morning Meditation",
      duration: "10 min",
      description: "Start your day with positive energy",
      videoUrl: "https://www.youtube.com/embed/2OEL4P1Rz04",
      difficulty: "Beginner",
      benefits: ["Motivation", "Focus"]
    },
    {
      id: 3,
      title: "Body Scan Relaxation",
      duration: "15 min",
      description: "Release tension from your entire body",
      videoUrl: "https://www.youtube.com/embed/ZToicYcHIOU",
      difficulty: "Intermediate",
      benefits: ["Relaxation", "Sleep prep"]
    },
    {
      id: 4,
      title: "Sleep Meditation",
      duration: "20 min",
      description: "Drift into peaceful sleep",
      videoUrl: "https://www.youtube.com/embed/1ZYbU82GVz4",
      difficulty: "Beginner",
      benefits: ["Better sleep", "Anxiety relief"]
    },
    {
      id: 5,
      title: "Anxiety Release Breathing",
      duration: "8 min",
      description: "Combat anxiety with guided breathing",
      videoUrl: "https://www.youtube.com/embed/4pLUleLdwY4",
      difficulty: "Beginner",
      benefits: ["Anxiety relief", "Focus"]
    },
    {
      id: 6,
      title: "Mindfulness Meditation",
      duration: "12 min",
      description: "Be present in this moment",
      videoUrl: "https://www.youtube.com/embed/oHv6vTKD6lg",
      difficulty: "Intermediate",
      benefits: ["Mindfulness", "Clarity"]
    }
  ];

  const exercises = {
    chest: [
      {title: "Push-ups Tutorial", url: "https://www.youtube.com/embed/IODxDxX7oi4", duration: "15 min"},
      {title: "Dumbbell Chest Press", url: "https://www.youtube.com/embed/4a5VtXz2hYg", duration: "12 min"},
      {title: "Chest Fly Workout", url: "https://www.youtube.com/embed/rJAnyAFrGfQ", duration: "10 min"}
    ],
    back: [
      {title: "Pull-ups Tutorial", url: "https://www.youtube.com/embed/eGo4IYlbE5g", duration: "20 min", altUrl: "https://www.youtube.com/results?search_query=Pull-ups+tutorial"},
      {title: "Back Strengthening", url: "https://www.youtube.com/embed/2Dk5H2Qv24A", duration: "15 min", altUrl: "https://www.youtube.com/results?search_query=back+strengthening+workout"}
    ],
    legs: [
      {title: "Squats Tutorial", url: "https://www.youtube.com/embed/aclHkVaku9U", duration: "18 min"},
      {title: "Leg Day Workout", url: "https://www.youtube.com/embed/eLkhMvL2qKo", duration: "30 min"}
    ],
    abs: [
      {title: "6-Pack Abs Workout", url: "https://www.youtube.com/embed/utBRJ7nwySE", duration: "25 min"},
      {title: "Core Strengthening", url: "https://www.youtube.com/embed/rYEjEFXcUs4", duration: "15 min"}
    ],
    arms: [
      {title: "Biceps & Triceps", url: "https://www.youtube.com/embed/Lxj0pXPc8Dg", duration: "20 min"},
      {title: "Arm Toning Workout", url: "https://www.youtube.com/embed/VZJJvtQzJZo", duration: "12 min"}
    ]
  };

  // Log daily mood
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, "moodCheckIns"), where("uid", "==", user.uid));
    onSnapshot(q, (snapshot) => {
      let moods = [];
      snapshot.forEach(doc => moods.push({...doc.data(), id: doc.id}));
      setMoodHistory(moods.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
    });
  }, [user]);

  const saveMoodCheckIn = async (mood) => {
    if (!user) return;
    try {
      await addDoc(collection(db, "moodCheckIns"), {
        uid: user.uid,
        mood: mood,
        date: new Date().toISOString().slice(0, 10),
        createdAt: serverTimestamp(),
        affirmation: affirmations[Math.floor(Math.random() * affirmations.length)]
      });
      setMoodCheckIn(mood);
      generateAffirmation();
    } catch (err) {
      console.error("Error saving mood:", err);
    }
  };

  const generateAffirmation = () => {
    setAffirmation(affirmations[Math.floor(Math.random() * affirmations.length)]);
  };

  const getMoodEmoji = (mood) => {
    const moods = {1: '😢', 2: '😕', 3: '😐', 4: '😊', 5: '😄'};
    return moods[mood] || '😐';
  };

  const getMoodTrend = () => {
    if (moodHistory.length < 2) return null;
    const today = moodHistory[0]?.mood || 0;
    const yesterday = moodHistory[1]?.mood || 0;
    if (today > yesterday) return 'improving 📈';
    if (today < yesterday) return 'needs attention 📉';
    return 'stable 📊';
  };

  return (
    <>
      {/* Main Card */}
      <Card sx={{boxShadow: '0 12px 30px rgba(0,0,0,0.1)', borderRadius: 2, mb:3}}>
        <CardHeader 
          title="🧠 Mental Wellness Hub"
          sx={{background: 'linear-gradient(135deg, #ec4899 0%, #f97316 100%)', color:'white'}}
        />
        <CardContent>
          {/* Daily Mood Check-in */}
          <Box sx={{mb:3, p:2, background: 'rgba(236,72,153,0.1)', borderRadius:1}}>
            <Typography variant="subtitle2" sx={{fontWeight:600, mb:2}}>How are you feeling today?</Typography>
            <Box sx={{display:'flex', gap:1, justifyContent:'center', mb:2}}>
              {[1, 2, 3, 4, 5].map(mood => (
                <Button
                  key={mood}
                  onClick={() => saveMoodCheckIn(mood)}
                  sx={{
                    fontSize:'2rem',
                    p:1,
                    minWidth:'auto',
                    transition: 'all 0.2s ease',
                    transform: moodCheckIn === mood ? 'scale(1.3)' : 'scale(1)',
                    '&:hover': {transform: 'scale(1.2)'}
                  }}
                >
                  {getMoodEmoji(mood)}
                </Button>
              ))}
            </Box>
            {moodCheckIn && (
              <Alert severity="success" sx={{animation: 'slideInUp 0.3s ease'}}>
                ✅ Mood logged! {getMoodTrend() && `Your mood is ${getMoodTrend()}`}
              </Alert>
            )}
          </Box>

          {/* AI Affirmation */}
          {affirmation && (
            <Box sx={{mb:3, p:2, background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)', borderRadius:1, color:'#fff', animation: 'slideInRight 0.5s ease'}}>
              <Box sx={{display:'flex', gap:1, alignItems:'center', mb:1}}>
                <AutoAwesomeIcon />
                <Typography variant="body2" sx={{fontWeight:600}}>Today's Affirmation</Typography>
              </Box>
              <Typography variant="body1" sx={{fontStyle:'italic', fontWeight:600}}>"{affirmation}"</Typography>
            </Box>
          )}

          {/* Mood Progress Chart */}
          {moodHistory.length > 0 && (
            <Box sx={{mb:3}}>
              <Typography variant="subtitle2" sx={{fontWeight:600, mb:1.5}}>Your 7-Day Mood Trend</Typography>
              <Box sx={{display:'flex', gap:1, alignItems:'flex-end', height:80}}>
                {moodHistory.slice(0, 7).reverse().map((item, idx) => (
                  <Box 
                    key={idx}
                    sx={{
                      flex:1,
                      background: `linear-gradient(135deg, ${['#ef4444', '#f97316', '#f59e0b', '#10b981', '#06b6d4'][item.mood-1]}, ${['#dc2626', '#ea580c', '#d97706', '#059669', '#0891b2'][item.mood-1]})`,
                      borderRadius: '4px 4px 0 0',
                      height: `${item.mood * 16}px`,
                      transition: 'all 0.3s ease',
                      '&:hover': {transform: 'scaleY(1.1)', cursor: 'pointer'},
                      textAlign: 'center',
                      display: 'flex',
                      alignItems: 'flex-end',
                      justifyContent: 'center',
                      pb: 0.5
                    }}
                  >
                    <Typography variant="caption" sx={{color:'white', fontWeight:700, fontSize:'0.8rem'}}>{getMoodEmoji(item.mood)}</Typography>
                  </Box>
                ))}
              </Box>
            </Box>
          )}

          <Divider sx={{my:2}} />

          {/* Meditation Videos */}
          <Typography variant="h6" sx={{fontWeight:700, mb:2}}>🧘 Guided Meditations</Typography>
          <Grid container spacing={1.5} sx={{mb:3}}>
            {meditations.map(med => (
              <Grid item xs={12} sm={6} key={med.id}>
                <Card sx={{
                  p:1.5,
                  background: 'rgba(0,0,0,0.02)',
                  transition: 'all 0.3s ease',
                  cursor: 'pointer',
                  '&:hover': {transform: 'translateY(-4px)', boxShadow: '0 8px 16px rgba(0,0,0,0.1)'}
                }}
                onClick={() => {
                  setSelectedMeditation(med);
                  setShowMeditationDialog(true);
                }}>
                  <Box sx={{display:'flex', alignItems:'center', gap:1, mb:1}}>
                    <Button size="small" variant="contained" sx={{minWidth:'auto', p:0.5}}>
                      <PlayArrowIcon />
                    </Button>
                    <Box sx={{flex:1}}>
                      <Typography variant="subtitle2" sx={{fontWeight:600}}>{med.title}</Typography>
                      <Typography variant="caption" sx={{color:'text.secondary'}}>{med.duration} • {med.difficulty}</Typography>
                    </Box>
                  </Box>
                  <Box sx={{display:'flex', gap:0.5, flexWrap:'wrap'}}>
                    {med.benefits.map(benefit => (
                      <Chip key={benefit} label={benefit} size="small" variant="outlined" />
                    ))}
                  </Box>
                </Card>
              </Grid>
            ))}
          </Grid>

          <Divider sx={{my:2}} />

          {/* Exercise Videos by Body Part */}
          <Typography variant="h6" sx={{fontWeight:700, mb:2}}>💪 Exercise Videos</Typography>
          <Grid container spacing={1.5}>
            {Object.entries(exercises).map(([bodyPart, videos]) => (
              <Grid item xs={12} sm={6} key={bodyPart}>
                <Card sx={{background: 'rgba(0,0,0,0.02)'}}>
                  <CardHeader 
                    title={bodyPart.charAt(0).toUpperCase() + bodyPart.slice(1)}
                    sx={{pb:1}}
                  />
                  <CardContent sx={{pt:0}}>
                    {videos.map((video, idx) => (
                      <Box key={idx} sx={{mb:1, pb:1, borderBottom: idx < videos.length - 1 ? '1px solid rgba(0,0,0,0.1)' : 'none'}}>
                        <Button 
                          fullWidth 
                          size="small"
                          onClick={() => {
                            setSelectedMeditation({title: video.title, videoUrl: video.url});
                            setShowMeditationDialog(true);
                          }}
                          sx={{textTransform:'none', justifyContent:'flex-start'}}
                          startIcon={<PlayArrowIcon />}
                        >
                          {video.title} ({video.duration})
                        </Button>
                      </Box>
                    ))}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>

      {/* Video Player Dialog */}
      <Dialog open={showMeditationDialog} onClose={() => setShowMeditationDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>{selectedMeditation?.title}</DialogTitle>
        <DialogContent sx={{pt:2}}>
          {selectedMeditation?.videoUrl && (
            <Box sx={{position: 'relative', paddingBottom: '56.25%', height: 0, overflow: 'hidden'}}>
              <iframe
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  border: 'none',
                  borderRadius: '8px'
                }}
                src={selectedMeditation.videoUrl}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </Box>
          )}

          {/* Fallback / External Link if embed is blocked */}
          {selectedMeditation?.videoUrl && (
            <Box sx={{mt:2, display:'flex', gap:1, alignItems:'center'}}>
              <Button
                variant="outlined"
                onClick={() => {
                  // Construct a watch URL from an embed URL if needed
                  let url = selectedMeditation.videoUrl;
                  try {
                    if (url.includes('/embed/')) {
                      url = url.replace('/embed/', '/watch?v=');
                    }
                    // If nocookie domain used, convert to regular youtube watch URL
                    url = url.replace('https://www.youtube-nocookie.com', 'https://www.youtube.com');
                    // Open in new tab
                    window.open(url, '_blank');
                  } catch (err) {
                    window.open(url, '_blank');
                  }
                }}
              >
                Open on YouTube
              </Button>
              <Typography variant="caption" sx={{color:'text.secondary'}}>
                If the video is unavailable in the player, open it on YouTube.
              </Typography>
            </Box>
          )}

          <Button 
            fullWidth 
            variant="contained" 
            startIcon={<ThumbUpIcon />}
            onClick={() => {
              alert('✅ Great job! Keep up with your wellness routine!');
              setShowMeditationDialog(false);
            }}
            sx={{mt:2, textTransform:'none', fontSize:'1rem'}}
          >
            Mark as Complete
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
