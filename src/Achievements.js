import React, { useState, useEffect } from 'react';
import { Box, Card, CardHeader, CardContent, Typography, Chip, Grid, Button, Dialog, DialogTitle, DialogContent } from '@mui/material';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import StarIcon from '@mui/icons-material/Star';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';

export default function Achievements({ data }) {
  const [achievements, setAchievements] = useState([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!data || data.length === 0) return;

    const newAchievements = [];
    const streak = data.length;
    const maxSteps = Math.max(...data.map(d => parseInt(d.steps) || 0));
    const avgSleep = (data.reduce((sum, d) => sum + parseFloat(d.sleepHours) || 0, 0) / data.length).toFixed(1);

    // Streak achievements
    if (streak >= 3) newAchievements.push({
      id: 'streak3',
      title: '3-Day Streak',
      description: 'Logged 3 consecutive days',
      icon: '🔥',
      color: '#ef4444',
      earned: true
    });
    if (streak >= 7) newAchievements.push({
      id: 'streak7',
      title: 'Week Warrior',
      description: 'Logged 7 consecutive days',
      icon: '⭐',
      color: '#f59e0b',
      earned: true
    });
    if (streak >= 30) newAchievements.push({
      id: 'streak30',
      title: 'Month Master',
      description: 'Logged 30 consecutive days',
      icon: '👑',
      color: '#6366f1',
      earned: true
    });

    // Steps achievements
    if (maxSteps >= 10000) newAchievements.push({
      id: 'steps10k',
      title: '10K Steps',
      description: 'Reached 10,000 steps',
      icon: '🏃',
      color: '#10b981',
      earned: true
    });
    if (maxSteps >= 15000) newAchievements.push({
      id: 'steps15k',
      title: '15K Steps',
      description: 'Reached 15,000 steps',
      icon: '🚀',
      color: '#6366f1',
      earned: true
    });

    // Sleep achievements
    if (avgSleep >= 7) newAchievements.push({
      id: 'sleep7',
      title: 'Good Sleep',
      description: 'Averaging 7+ hours sleep',
      icon: '😴',
      color: '#8b5cf6',
      earned: true
    });
    if (avgSleep >= 8) newAchievements.push({
      id: 'sleep8',
      title: 'Sleep Champion',
      description: 'Averaging 8+ hours sleep',
      icon: '😴✨',
      color: '#6366f1',
      earned: true
    });

    // First entry
    if (data.length >= 1) newAchievements.push({
      id: 'firstEntry',
      title: 'Getting Started',
      description: 'Added your first entry',
      icon: '🎯',
      color: '#10b981',
      earned: true
    });

    setAchievements(newAchievements);
  }, [data]);

  return (
    <>
      <Card>
        <CardHeader 
          title={`🏆 Achievements (${achievements.length})`}
          sx={{background:'linear-gradient(135deg, #f59e0b 0%, #f97316 100%)', color:'white'}}
        />
        <CardContent>
          {achievements.length === 0 ? (
            <Box sx={{textAlign:'center', py:3}}>
              <Typography sx={{color:'text.secondary', mb:2}}>
                Start logging to earn achievements! 🎯
              </Typography>
              <Typography variant="body2" sx={{color:'text.secondary'}}>
                • 3-day streak: 🔥  
                • 10k steps: 🏃  
                • 7+ hours sleep: 😴  
              </Typography>
            </Box>
          ) : (
            <Box>
              <Grid container spacing={1}>
                {achievements.map(achievement => (
                  <Grid item xs={6} sm={4} md={3} key={achievement.id}>
                    <Box
                      sx={{
                        background: `${achievement.color}20`,
                        border: `2px solid ${achievement.color}`,
                        borderRadius: 2,
                        p: 1.5,
                        textAlign: 'center',
                        cursor: 'pointer',
                        transition: 'all 0.3s',
                        '&:hover': {
                          transform: 'scale(1.05)',
                          boxShadow: `0 0 15px ${achievement.color}40`
                        }
                      }}
                      onClick={() => setOpen(achievement)}
                    >
                      <Typography variant="h5" sx={{mb: 0.5}}>
                        {achievement.icon}
                      </Typography>
                      <Typography variant="caption" sx={{fontWeight: 600, display:'block'}}>
                        {achievement.title}
                      </Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
              <Button 
                fullWidth 
                variant="outlined" 
                sx={{mt: 2}}
                onClick={() => setOpen({
                  title: 'All Achievements',
                  description: 'Keep logging to earn more badges and reach new milestones!'
                })}
              >
                View All
              </Button>
            </Box>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!open} onClose={() => setOpen(false)}>
        <DialogTitle>{open?.title || ''}</DialogTitle>
        <DialogContent>
          <Typography>{open?.description || ''}</Typography>
        </DialogContent>
      </Dialog>
    </>
  );
}
