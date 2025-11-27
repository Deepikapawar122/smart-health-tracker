import React, { useState } from "react";
import { auth } from "./firebase";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { 
  Button, TextField, Typography, Paper, Alert, Link, Avatar, Box, 
  Container, InputAdornment, IconButton, CssBaseline, Stepper, Step, 
  StepLabel
} from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";
import EmailIcon from "@mui/icons-material/Email";
import LockIcon from "@mui/icons-material/Lock";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";

export default function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSignup(e) {
    e.preventDefault();
    if (pass !== confirm) return setError("Passwords do not match!");
    if (pass.length < 6) return setError("Password must be at least 6 characters!");
    
    setLoading(true);
    try {
      const userRes = await createUserWithEmailAndPassword(auth, email, pass);
      await updateProfile(userRes.user, { displayName: name });
      setSuccess("Account created successfully! Redirecting to login...");
      setError("");
      setTimeout(() => window.location.href = "/login", 2000);
      setName(""); 
      setEmail(""); 
      setPass(""); 
      setConfirm("");
    } catch (err) {
      setError(err.message);
      setSuccess("");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Box sx={{
      background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      py: 2
    }}>
      <CssBaseline />
      <Container maxWidth="sm">
        <Paper elevation={8} sx={{
          p: 4,
          borderRadius: 3,
          background: 'white'
        }}>
          {/* Logo/Header */}
          <Box sx={{textAlign: 'center', mb: 3}}>
            <Box sx={{
              width: 60,
              height: 60,
              background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 32,
              mx: 'auto',
              mb: 2
            }}>
              ❤️
            </Box>
            <Typography variant="h4" sx={{fontWeight: 700, mb: 1}}>
              SmartHealth
            </Typography>
            <Typography variant="body2" sx={{color: 'text.secondary'}}>
              Join thousands tracking their health
            </Typography>
          </Box>

          <Typography variant="h6" sx={{fontWeight: 600, mb: 3, textAlign: 'center'}}>
            Create Your Account
          </Typography>

          <form onSubmit={handleSignup}>
            <TextField 
              label="Full Name" 
              value={name} 
              onChange={e => setName(e.target.value)} 
              margin="normal" 
              fullWidth 
              required 
              variant="outlined"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonIcon sx={{color: 'primary.main', mr: 1}} />
                  </InputAdornment>
                )
              }}
            />
            <TextField 
              label="Email Address" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              margin="normal" 
              type="email" 
              fullWidth 
              required 
              variant="outlined"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailIcon sx={{color: 'primary.main', mr: 1}} />
                  </InputAdornment>
                )
              }}
            />
            <TextField 
              label="Password" 
              value={pass} 
              onChange={e => setPass(e.target.value)} 
              margin="normal" 
              type={showPassword ? "text" : "password"} 
              fullWidth 
              required 
              variant="outlined"
              helperText="At least 6 characters"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockIcon sx={{color: 'primary.main', mr: 1}} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                      size="small"
                    >
                      {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />
            <TextField 
              label="Confirm Password" 
              value={confirm} 
              onChange={e => setConfirm(e.target.value)} 
              margin="normal" 
              type={showConfirm ? "text" : "password"} 
              fullWidth 
              required 
              variant="outlined"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockIcon sx={{color: 'primary.main', mr: 1}} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowConfirm(!showConfirm)}
                      edge="end"
                      size="small"
                    >
                      {showConfirm ? <VisibilityOffIcon /> : <VisibilityIcon />}
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />
            <Button 
              fullWidth 
              type="submit" 
              variant="contained" 
              sx={{
                mt: 3,
                mb: 2,
                py: 1.5,
                fontSize: '1rem',
                fontWeight: 600
              }}
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account"}
            </Button>
          </form>

          {error && <Alert severity="error" sx={{mb: 2}}>{error}</Alert>}
          {success && <Alert severity="success" sx={{mb: 2}}>{success}</Alert>}

          <Box sx={{textAlign: 'center', mt: 3}}>
            <Typography variant="body2" sx={{color: 'text.secondary', mb: 1}}>
              Already have an account?
            </Typography>
            <Link 
              href="/login" 
              sx={{
                fontWeight: 600,
                textDecoration: 'none',
                color: 'primary.main',
                '&:hover': {
                  textDecoration: 'underline'
                }
              }}
            >
              Sign in here
            </Link>
          </Box>

          <Box sx={{mt: 4, pt: 3, borderTop: '1px solid #e2e8f0'}}>
            <Typography variant="caption" sx={{color: 'text.secondary', display: 'block', textAlign: 'center'}}>
              By creating an account, you agree to our Terms of Service
            </Typography>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
