import React, { useState, useEffect } from 'react';
import { Box, Card, CardHeader, CardContent, Typography, Button, Grid, Chip, Avatar, TextField, Dialog, DialogTitle, DialogContent, Rating, IconButton, Tooltip, Badge, List, ListItem, ListItemAvatar, ListItemText, Alert } from '@mui/material';
import { auth, db } from "./firebase";
import { collection, addDoc, query, where, onSnapshot, doc, updateDoc, deleteDoc, serverTimestamp } from "firebase/firestore";
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import DirectionsRunIcon from '@mui/icons-material/DirectionsRun';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import SendIcon from '@mui/icons-material/Send';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

export default function NearbyFitnessHub() {
  const [nearbyUsers, setNearbyUsers] = useState([]);
  const [userLocation, setUserLocation] = useState(null);
  const [userStatus, setUserStatus] = useState('Jogging');
  const [showDialog, setShowDialog] = useState(false);
  const [requests, setRequests] = useState([]);
  const [privacyMode, setPrivacyMode] = useState('friends'); // 'public', 'friends', 'women', 'hidden'
  const user = auth.currentUser;

  const statuses = ['Jogging', 'Gym', 'Yoga', 'Cycling', 'Free to Join', 'Walking'];

  // Get user's location
  useEffect(() => {
    if (navigator.geolocation && user) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const loc = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            timestamp: new Date()
          };
          setUserLocation(loc);
          
          // Save user's location to Firebase
          updateUserLocation(loc);
        },
        (error) => console.error("Geolocation error:", error)
      );

      // Update location every 30 seconds
      const interval = setInterval(() => {
        navigator.geolocation.getCurrentPosition((position) => {
          const loc = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            timestamp: new Date()
          };
          setUserLocation(loc);
          updateUserLocation(loc);
        });
      }, 30000);

      return () => clearInterval(interval);
    }
  }, [user]);

  // Update user location in Firebase
  async function updateUserLocation(location) {
    try {
      const q = query(collection(db, "userStatus"), where("uid", "==", user.uid));
      const snapshot = await new Promise((resolve) => {
        const unsub = onSnapshot(q, resolve);
      });
      
      if (snapshot.empty) {
        await addDoc(collection(db, "userStatus"), {
          uid: user.uid,
          name: user.displayName,
          email: user.email,
          status: userStatus,
          location: location,
          privacyMode: privacyMode,
          timestamp: serverTimestamp(),
          profilePic: user.photoURL || '👤'
        });
      } else {
        const docRef = snapshot.docs[0].ref;
        await updateDoc(docRef, {
          location: location,
          status: userStatus,
          privacyMode: privacyMode,
          timestamp: serverTimestamp()
        });
      }
    } catch (err) {
      console.error("Error updating location:", err);
    }
  }

  // Fetch nearby users (within 5km)
  useEffect(() => {
    if (!userLocation) return;

    const q = query(collection(db, "userStatus"));
    const unsub = onSnapshot(q, (snapshot) => {
      const nearby = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        if (data.uid === user.uid) return; // Skip self

        const distance = calculateDistance(
          userLocation.latitude,
          userLocation.longitude,
          data.location?.latitude || 0,
          data.location?.longitude || 0
        );

        if (distance <= 5) { // 5km radius
          nearby.push({ ...data, id: doc.id, distance: distance.toFixed(2) });
        }
      });
      
      setNearbyUsers(nearby.sort((a, b) => a.distance - b.distance));
    });

    return () => unsub();
  }, [userLocation, user]);

  // Calculate distance between two coordinates (Haversine formula)
  function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  // Send join request
  async function sendJoinRequest(targetUser) {
    try {
      await addDoc(collection(db, "joinRequests"), {
        fromUid: user.uid,
        fromName: user.displayName,
        toUid: targetUser.uid,
        toName: targetUser.name,
        status: 'pending',
        message: `Hey! Let's ${userStatus.toLowerCase()} together!`,
        createdAt: serverTimestamp()
      });
      alert('✅ Request sent! Waiting for their response...');
    } catch (err) {
      console.error("Error sending request:", err);
    }
  }

  // Fetch join requests
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, "joinRequests"), where("toUid", "==", user.uid), where("status", "==", "pending"));
    const unsub = onSnapshot(q, (snapshot) => {
      const reqs = [];
      snapshot.forEach((doc) => reqs.push({...doc.data(), id: doc.id}));
      setRequests(reqs);
    });
    return () => unsub();
  }, [user]);

  // Accept/Reject request
  async function handleRequest(requestId, accepted) {
    try {
      await updateDoc(doc(db, "joinRequests", requestId), {
        status: accepted ? 'accepted' : 'rejected'
      });
    } catch (err) {
      console.error("Error handling request:", err);
    }
  }

  const getStatusColor = (status) => {
    const colors = {
      'Jogging': '#ef4444',
      'Gym': '#6366f1',
      'Yoga': '#10b981',
      'Cycling': '#f59e0b',
      'Free to Join': '#06b6d4',
      'Walking': '#8b5cf6'
    };
    return colors[status] || '#6366f1';
  };

  return (
    <>
      <Card sx={{boxShadow: '0 12px 30px rgba(0,0,0,0.1)', borderRadius: 2}}>
        <CardHeader 
          title="🏃 Nearby Fitness Community"
          action={
            <Button 
              startIcon={<AddIcon />} 
              onClick={() => setShowDialog(true)}
              size="small"
            >
              Set Status
            </Button>
          }
          sx={{background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)', color:'white'}}
        />
        <CardContent>
          {/* User's Current Status */}
          <Box sx={{mb:3, p:2, background: 'rgba(6,182,212,0.1)', borderRadius:1}}>
            <Typography variant="body2" sx={{color:'text.secondary', mb:1}}>Your Status</Typography>
            <Box sx={{display:'flex', gap:1, alignItems:'center', mb:1}}>
              <Chip 
                label={userStatus} 
                icon={<DirectionsRunIcon />}
                sx={{background: getStatusColor(userStatus), color: 'white', fontWeight: 600}}
              />
              <Chip 
                label={`${userLocation ? userLocation.latitude.toFixed(2) : 'Getting location...'}°`}
                icon={<LocationOnIcon />}
                variant="outlined"
                size="small"
              />
            </Box>
            <Box sx={{display:'flex', gap:1, flexWrap:'wrap'}}>
              {privacyMode === 'hidden' && <Chip label="🔒 Hidden" size="small" variant="filled" />}
              {privacyMode === 'women' && <Chip label="👩 Women Only" size="small" variant="filled" />}
              {privacyMode === 'friends' && <Chip label="👥 Friends Only" size="small" variant="filled" />}
              {privacyMode === 'public' && <Chip label="🌍 Public" size="small" variant="filled" />}
            </Box>
          </Box>

          {/* Join Requests */}
          {requests.length > 0 && (
            <Alert severity="info" sx={{mb:2}}>
              📬 You have {requests.length} new request{requests.length > 1 ? 's' : ''}!
            </Alert>
          )}

          {requests.length > 0 && (
            <Box sx={{mb:3}}>
              <Typography variant="subtitle2" sx={{fontWeight:600, mb:1}}>Pending Requests</Typography>
              <List sx={{p:0}}>
                {requests.map((req) => (
                  <ListItem key={req.id} sx={{background: 'rgba(0,0,0,0.02)', borderRadius:1, mb:1}}>
                    <ListItemAvatar>
                      <Avatar sx={{background: '#6366f1'}}>{req.fromName?.[0]}</Avatar>
                    </ListItemAvatar>
                    <ListItemText 
                      primary={req.fromName}
                      secondary={req.message}
                    />
                    <Box sx={{display:'flex', gap:0.5}}>
                      <Tooltip title="Accept">
                        <IconButton 
                          size="small" 
                          color="success"
                          onClick={() => handleRequest(req.id, true)}
                        >
                          <CheckCircleIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Decline">
                        <IconButton 
                          size="small" 
                          color="error"
                          onClick={() => handleRequest(req.id, false)}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </ListItem>
                ))}
              </List>
            </Box>
          )}

          {/* Nearby Users */}
          <Typography variant="subtitle2" sx={{fontWeight:600, mb:1.5}}>
            🗺️ Nearby Users ({nearbyUsers.length})
          </Typography>
          
          {nearbyUsers.length === 0 ? (
            <Typography sx={{textAlign:'center', py:2, color:'text.secondary'}}>
              No one nearby yet. Share your status to connect!
            </Typography>
          ) : (
            <Grid container spacing={1.5}>
              {nearbyUsers.map((person) => (
                <Grid item xs={12} key={person.id}>
                  <Card sx={{
                    p:1.5,
                    background: 'rgba(0,0,0,0.02)',
                    transition: 'all 0.3s ease',
                    '&:hover': {transform: 'translateX(4px)', background: 'rgba(99,102,241,0.05)'}
                  }}>
                    <Box sx={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                      <Box sx={{display:'flex', gap:1, alignItems:'center', flex:1}}>
                        <Avatar sx={{background: '#6366f1'}}>{person.name?.[0]}</Avatar>
                        <Box sx={{flex:1}}>
                          <Typography variant="subtitle2" sx={{fontWeight:600}}>{person.name}</Typography>
                          <Box sx={{display:'flex', gap:1, alignItems:'center', mt:0.3}}>
                            <Chip 
                              label={person.status}
                              size="small"
                              sx={{background: getStatusColor(person.status), color:'white', fontWeight:600}}
                            />
                            <Typography variant="caption" sx={{color:'text.secondary', fontWeight:600}}>
                              📍 {person.distance} km away
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                      <Button 
                        size="small"
                        variant="contained"
                        endIcon={<SendIcon />}
                        onClick={() => sendJoinRequest(person)}
                        sx={{background: getStatusColor(person.status)}}
                      >
                        Join
                      </Button>
                    </Box>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </CardContent>
      </Card>

      {/* Status Dialog */}
      <Dialog open={showDialog} onClose={() => setShowDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Update Your Status</DialogTitle>
        <DialogContent sx={{pt:2}}>
          <Typography variant="caption" sx={{color:'text.secondary', mb:1.5, display:'block'}}>
            What are you doing right now?
          </Typography>
          <Box sx={{display:'flex', flexDirection:'column', gap:1, mb:3}}>
            {statuses.map((status) => (
              <Button 
                key={status}
                variant={userStatus === status ? "contained" : "outlined"}
                onClick={() => setUserStatus(status)}
                sx={{textTransform:'none', fontSize:'0.95rem', justifyContent:'flex-start'}}
              >
                {status}
              </Button>
            ))}
          </Box>

          <Typography variant="caption" sx={{color:'text.secondary', mb:1, display:'block', fontWeight:600}}>
            Privacy Level
          </Typography>
          <Box sx={{display:'flex', flexDirection:'column', gap:1}}>
            <Button 
              variant={privacyMode === 'public' ? "contained" : "outlined"}
              onClick={() => setPrivacyMode('public')}
              sx={{textTransform:'none'}}
            >
              🌍 Public - Visible to everyone
            </Button>
            <Button 
              variant={privacyMode === 'friends' ? "contained" : "outlined"}
              onClick={() => setPrivacyMode('friends')}
              sx={{textTransform:'none'}}
            >
              👥 Friends Only
            </Button>
            <Button 
              variant={privacyMode === 'women' ? "contained" : "outlined"}
              onClick={() => setPrivacyMode('women')}
              sx={{textTransform:'none'}}
            >
              👩 Women Only
            </Button>
            <Button 
              variant={privacyMode === 'hidden' ? "contained" : "outlined"}
              onClick={() => setPrivacyMode('hidden')}
              sx={{textTransform:'none'}}
            >
              🔒 Hidden - Don't show me
            </Button>
          </Box>

          <Button 
            fullWidth 
            variant="contained"
            onClick={() => {
              updateUserLocation(userLocation);
              setShowDialog(false);
            }}
            sx={{mt:3, textTransform:'none', fontSize:'1rem', fontWeight:600}}
          >
            Save Status
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
