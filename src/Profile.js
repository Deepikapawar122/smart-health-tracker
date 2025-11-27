import React, { useState, useEffect } from "react";
import { auth, db } from "./firebase";
import { updatePassword, signOut } from "firebase/auth";
import { 
  Box, Card, CardContent, CardHeader, TextField, Button, Typography, Alert, 
  AppBar, Toolbar, Container, IconButton, Avatar, Divider, Paper, CssBaseline,
  Chip, List, ListItem, ListItemText, ListItemSecondaryAction
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import LogoutIcon from "@mui/icons-material/Logout";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import MailIcon from "@mui/icons-material/Mail";
import PersonIcon from "@mui/icons-material/Person";
import DeleteIcon from "@mui/icons-material/Delete";
import { collection, query, where, onSnapshot, deleteDoc, doc } from "firebase/firestore";

export default function Profile() {
  const user = auth.currentUser;
  const [newPass, setNewPass] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  // ⭐ Emergency Contacts State
  const [contacts, setContacts] = useState([]);

  // ⭐ Fetch emergency contacts
  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, "userEmergencyContacts"),
      where("uid", "==", user.uid)
    );

    const unsub = onSnapshot(q, (snapshot) => {
      const arr = [];
      snapshot.forEach((d) => arr.push({ id: d.id, ...d.data() }));
      setContacts(arr);
    });

    return () => unsub();
  }, [user]);

  async function handleDeleteContact(id) {
    try {
      await deleteDoc(doc(db, "userEmergencyContacts", id));
      alert("🗑️ Emergency contact removed.");
    } catch (err) {
      alert("❌ Failed to delete contact.");
    }
  }

  async function handleChangePass(e) {
    e.preventDefault();
    try {
      if (newPass !== confirm) return setError("Passwords don't match");
      if (newPass.length < 6) return setError("Password must be at least 6 characters");
      
      setLoading(true);
      await updatePassword(user, newPass);
      setMessage("Password updated successfully!");
      setError("");
      setNewPass("");
      setConfirm("");
    } catch (err) {
      setError(err.message);
      setMessage("");
    } finally {
      setLoading(false);
    }
  }

  const memberSince = user?.metadata?.creationTime 
    ? new Date(user.metadata.creationTime).toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      })
    : 'N/A';

  return (
    <Box sx={{minHeight: '100vh', bgcolor: '#f8fafc'}}>
      <CssBaseline />
      
      {/* Header */}
      <AppBar position="static" sx={{background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)'}}>
        <Toolbar>
          <IconButton 
            color="inherit" 
            onClick={() => window.location.href = '/dashboard'}
            sx={{mr: 2}}
          >
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h6" sx={{flexGrow: 1, fontWeight: 700}}>
            My Profile
          </Typography>
          <IconButton 
            color="inherit" 
            onClick={() => signOut(auth)}
            title="Logout"
          >
            <LogoutIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Container maxWidth="md" sx={{py: 4}}>
        
        {/* Profile Header */}
        <Card sx={{mb: 3, background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)', color: 'white'}}>
          <CardContent sx={{textAlign: 'center', py: 4}}>
            <Avatar 
              sx={{
                width: 100,
                height: 100,
                mx: 'auto',
                mb: 2,
                bgcolor: 'rgba(255,255,255,0.2)',
                fontSize: '2.5rem',
                fontWeight: 700
              }}
            >
              {user?.displayName?.[0]?.toUpperCase()}
            </Avatar>
            <Typography variant="h4" sx={{fontWeight: 700, mb: 1}}>
              {user?.displayName}
            </Typography>
            <Typography variant="body1" sx={{opacity: 0.9}}>
              Health Tracker Member
            </Typography>
          </CardContent>
        </Card>

        {/* Account Information */}
        <Card sx={{mb: 3}}>
          <CardHeader 
            title="Account Information" 
            sx={{background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)', color: 'white'}}
          />
          <CardContent sx={{pt: 3}}>

            {/* Full Name */}
            <Box sx={{display: 'flex', alignItems: 'center', gap: 2, mb: 2}}>
              <Box sx={{
                background: '#f1f5f9',
                padding: 1.5,
                borderRadius: 1
              }}>
                <PersonIcon sx={{color: '#6366f1'}} />
              </Box>
              <Box>
                <Typography variant="caption" sx={{color: 'text.secondary'}}>Full Name</Typography>
                <Typography variant="body1" sx={{fontWeight: 600}}>
                  {user?.displayName}
                </Typography>
              </Box>
            </Box>

            {/* Email */}
            <Box sx={{display: 'flex', alignItems: 'center', gap: 2, mb: 2}}>
              <Box sx={{
                background: '#f1f5f9',
                padding: 1.5,
                borderRadius: 1
              }}>
                <MailIcon sx={{color: '#ef4444'}} />
              </Box>
              <Box>
                <Typography variant="caption" sx={{color: 'text.secondary'}}>Email Address</Typography>
                <Typography variant="body1" sx={{fontWeight: 600, wordBreak: 'break-all'}}>
                  {user?.email}
                </Typography>
              </Box>
            </Box>

            {/* Member since */}
            <Box sx={{display: 'flex', alignItems: 'center', gap: 2}}>
              <Box sx={{
                background: '#f1f5f9',
                padding: 1.5,
                borderRadius: 1
              }}>
                <CalendarTodayIcon sx={{color: '#10b981'}} />
              </Box>
              <Box>
                <Typography variant="caption" sx={{color: 'text.secondary'}}>Member Since</Typography>
                <Typography variant="body1" sx={{fontWeight: 600}}>
                  {memberSince}
                </Typography>
              </Box>
            </Box>

          </CardContent>
        </Card>

        {/* Emergency Contacts */}
        <Card sx={{mb: 3}}>
          <CardHeader 
            title="Emergency Contacts" 
            sx={{background: '#fee2e2', color: '#b91c1c'}}
          />
          <CardContent sx={{pt: 2}}>

            {contacts.length === 0 ? (
              <Typography sx={{color: 'text.secondary', textAlign: 'center'}}>
                No emergency contacts saved yet.
              </Typography>
            ) : (
              <List>
                {contacts.map((c) => (
                  <ListItem key={c.id} sx={{borderBottom: '1px solid #f3f4f6'}}>
                    <ListItemText 
                      primary={c.name}
                      secondary={c.phone}
                      primaryTypographyProps={{fontWeight: 600}}
                    />
                    <ListItemSecondaryAction>
                      <IconButton 
                        edge="end" 
                        color="error" 
                        onClick={() => handleDeleteContact(c.id)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </ListItemSecondaryAction>
                  </ListItem>
                ))}
              </List>
            )}

          </CardContent>
        </Card>

        {/* Change Password */}
        <Card sx={{mb: 3}}>
          <CardHeader 
            title="Change Password" 
            sx={{background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)', color: 'white'}}
          />
          <CardContent sx={{pt: 3}}>
            
            <form onSubmit={handleChangePass}>
              <TextField 
                label="New Password" 
                type={showPassword ? "text" : "password"}
                value={newPass} 
                onChange={e => setNewPass(e.target.value)} 
                fullWidth 
                required
                sx={{mb: 2}}
                helperText="Minimum 6 characters"
                InputProps={{
                  endAdornment: (
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                      size="small"
                    >
                      {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                    </IconButton>
                  )
                }}
              />

              <TextField 
                label="Confirm Password" 
                type={showConfirm ? "text" : "password"}
                value={confirm} 
                onChange={e => setConfirm(e.target.value)} 
                fullWidth 
                required
                sx={{mb: 2}}
                InputProps={{
                  endAdornment: (
                    <IconButton
                      onClick={() => setShowConfirm(!showConfirm)}
                      edge="end"
                      size="small"
                    >
                      {showConfirm ? <VisibilityOffIcon /> : <VisibilityIcon />}
                    </IconButton>
                  )
                }}
              />

              <Button 
                type="submit" 
                variant="contained"
                fullWidth
                disabled={loading}
                sx={{py: 1.2}}
              >
                {loading ? "Updating..." : "Update Password"}
              </Button>
            </form>

            {error && <Alert severity="error" sx={{mt: 2}}>{error}</Alert>}
            {message && <Alert severity="success" sx={{mt: 2}}>{message}</Alert>}

          </CardContent>
        </Card>

        {/* Your Health Journey */}
        <Card>
          <CardHeader 
            title="Your Health Journey" 
            sx={{background: '#f1eafe', color: '#6366f1'}}
          />
          <CardContent sx={{pt: 3}}>
            
            <Typography variant="h6" sx={{mb: 2, fontWeight: 600}}>
              Welcome to SmartHealth! 🌟
            </Typography>

            <Typography variant="body2" sx={{mb: 2, lineHeight: 1.6}}>
              You're on an exciting journey toward better health and wellness.
            </Typography>

            <Box sx={{mt: 3, pt: 3, borderTop: '1px solid #e2e8f0'}}>
              <Typography variant="subtitle2" sx={{fontWeight: 600, mb: 2}}>
                Health Tips:
              </Typography>

              <Box sx={{display: 'flex', flexDirection: 'column', gap: 1}}>
                <Chip label="💪 Aim for 10,000 steps daily" variant="outlined" />
                <Chip label="❤️ Keep resting heart rate 60-100 bpm" variant="outlined" />
                <Chip label="😴 Get 7-9 hours of sleep" variant="outlined" />
                <Chip label="📊 Track consistently for better insights" variant="outlined" />
              </Box>
            </Box>

            <Typography variant="body2" sx={{mt: 3, pt: 3, borderTop: '1px solid #e2e8f0', color: 'text.secondary'}}>
              Small consistent steps lead to big results! 🚀
            </Typography>

          </CardContent>
        </Card>

      </Container>
    </Box>
  );
}
