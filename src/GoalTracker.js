import React, { useState, useEffect } from 'react';
import { Box, Card, CardHeader, CardContent, Typography, Button, TextField, Dialog, DialogTitle, DialogContent, LinearProgress, Chip, Grid, IconButton, Alert } from '@mui/material';
import { auth, db } from "./firebase";
import { collection, addDoc, query, where, onSnapshot, deleteDoc, doc, updateDoc } from "firebase/firestore";
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';

export default function GoalTracker() {
  const [goals, setGoals] = useState([]);
  const [showDialog, setShowDialog] = useState(false);
  const [formData, setFormData] = useState({ name: '', target: '', unit: '', category: '' });
  const user = auth.currentUser;

  const categories = [
    { label: '🏃 Steps', value: 'steps', defaultTarget: '10000' },
    { label: '😴 Sleep', value: 'sleep', defaultTarget: '8' },
    { label: '💧 Water', value: 'water', defaultTarget: '8' },
    { label: '❤️ Heart Health', value: 'heart', defaultTarget: '70' },
    { label: '🏋️ Exercise', value: 'exercise', defaultTarget: '30' }
  ];

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, "goals"), where("uid", "==", user.uid));
    onSnapshot(q, snapshot => {
      let arr = [];
      snapshot.forEach(doc => arr.push({...doc.data(), id: doc.id}));
      setGoals(arr);
    });
  }, [user]);

  const handleAddGoal = async () => {
    if (!formData.name || !formData.target) return;
    try {
      await addDoc(collection(db, "goals"), {
        uid: user.uid,
        name: formData.name,
        target: parseFloat(formData.target),
        unit: formData.unit,
        category: formData.category,
        progress: 0,
        createdAt: new Date()
      });
      setFormData({ name: '', target: '', unit: '', category: '' });
      setShowDialog(false);
    } catch (err) {
      console.error("Error adding goal:", err);
    }
  };

  const handleUpdateProgress = async (goalId, newProgress) => {
    try {
      await updateDoc(doc(db, "goals", goalId), {
        progress: Math.min(newProgress, goals.find(g => g.id === goalId).target)
      });
    } catch (err) {
      console.error("Error updating goal:", err);
    }
  };

  const handleDeleteGoal = async (id) => {
    try {
      await deleteDoc(doc(db, "goals", id));
    } catch (err) {
      console.error("Error deleting goal:", err);
    }
  };

  return (
    <>
      <Card>
        <CardHeader 
          title="🎯 Goals & Targets"
          action={
            <Button 
              startIcon={<AddIcon />} 
              onClick={() => setShowDialog(true)}
              size="small"
            >
              New Goal
            </Button>
          }
          sx={{background:'linear-gradient(135deg, #84cc16 0%, #10b981 100%)', color:'white'}}
        />
        <CardContent>
          {goals.length === 0 ? (
            <Box sx={{textAlign:'center', py:3}}>
              <Typography variant="body2" sx={{color:'text.secondary', mb:2}}>
                No goals set yet. Click "New Goal" to create your first health target.
              </Typography>
            </Box>
          ) : (
            <Grid container spacing={2}>
              {goals.map(goal => {
                const percentage = goal.target > 0 ? (goal.progress / goal.target) * 100 : 0;
                return (
                  <Grid item xs={12} key={goal.id}>
                    <Box sx={{p:2, border:'1px solid #e2e8f0', borderRadius:1}}>
                      <Box sx={{display:'flex', justifyContent:'space-between', alignItems:'center', mb:1}}>
                        <Typography variant="subtitle2" sx={{fontWeight:600}}>
                          {goal.name}
                        </Typography>
                        <IconButton 
                          size="small" 
                          color="error"
                          onClick={() => handleDeleteGoal(goal.id)}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Box>
                      
                      <LinearProgress 
                        variant="determinate" 
                        value={Math.min(percentage, 100)} 
                        sx={{mb:1, height:8, borderRadius:1}}
                      />
                      
                      <Box sx={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                        <Typography variant="caption" sx={{color:'text.secondary'}}>
                          {goal.progress} / {goal.target} {goal.unit}
                        </Typography>
                        <Box sx={{display:'flex', gap:0.5}}>
                          <Button 
                            size="small"
                            variant="text"
                            onClick={() => handleUpdateProgress(goal.id, goal.progress + 1)}
                          >
                            +
                          </Button>
                          <Button 
                            size="small"
                            variant="text"
                            onClick={() => handleUpdateProgress(goal.id, Math.max(goal.progress - 1, 0))}
                          >
                            −
                          </Button>
                        </Box>
                      </Box>

                      {percentage >= 100 && (
                        <Box sx={{mt:1, display:'flex', alignItems:'center', gap:1, color:'#10b981'}}>
                          <CheckCircleIcon fontSize="small" />
                          <Typography variant="caption" sx={{fontWeight:600}}>
                            Goal Achieved! 🎉
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  </Grid>
                );
              })}
            </Grid>
          )}
        </CardContent>
      </Card>

      <Dialog open={showDialog} onClose={() => setShowDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create New Goal</DialogTitle>
        <DialogContent sx={{pt:2}}>
          <TextField 
            fullWidth 
            label="Goal Name" 
            placeholder="e.g., Daily Steps Goal"
            value={formData.name}
            onChange={e => setFormData({...formData, name: e.target.value})}
            sx={{mb:2}}
          />
          
          <Box sx={{mb:2}}>
            <Typography variant="caption" sx={{fontWeight:600, display:'block', mb:1}}>
              Quick Categories
            </Typography>
            <Box sx={{display:'flex', gap:1, flexWrap:'wrap'}}>
              {categories.map(cat => (
                <Chip 
                  key={cat.value}
                  label={cat.label}
                  onClick={() => setFormData({
                    ...formData, 
                    category: cat.value,
                    target: cat.defaultTarget
                  })}
                  variant={formData.category === cat.value ? "filled" : "outlined"}
                />
              ))}
            </Box>
          </Box>

          <TextField 
            fullWidth 
            label="Target Value" 
            type="number"
            placeholder="e.g., 10000"
            value={formData.target}
            onChange={e => setFormData({...formData, target: e.target.value})}
            sx={{mb:2}}
          />

          <TextField 
            fullWidth 
            label="Unit" 
            placeholder="e.g., steps, hours, liters"
            value={formData.unit}
            onChange={e => setFormData({...formData, unit: e.target.value})}
            sx={{mb:2}}
          />

          <Button 
            fullWidth 
            variant="contained" 
            onClick={handleAddGoal}
            disabled={!formData.name || !formData.target}
          >
            Create Goal
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
