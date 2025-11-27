import React, { useState } from "react";
import { auth } from "./firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { 
  Button, TextField, Typography, Paper, Alert, Link, Box, Container, 
  InputAdornment, IconButton, CssBaseline
} from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import EmailIcon from "@mui/icons-material/Email";
import LockIcon from "@mui/icons-material/Lock";

export default function Login() {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, pass);
      window.location.href = "/dashboard";
    } catch (err) {
      setError(err.message);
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
          background: 'white',
          backdropFilter: 'blur(10px)'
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
              Track, Monitor, Thrive
            </Typography>
          </Box>

          <Typography variant="h6" sx={{fontWeight: 600, mb: 3, textAlign: 'center'}}>
            Welcome Back
          </Typography>

          <form onSubmit={handleLogin}>
            <TextField 
              label="Email Address" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              margin="normal" 
              fullWidth 
              required 
              type="email"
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
              {loading ? "Signing In..." : "Sign In"}
            </Button>
          </form>

          {error && <Alert severity="error" sx={{mb: 2}}>{error}</Alert>}

          <Box sx={{textAlign: 'center', mt: 3}}>
            <Typography variant="body2" sx={{color: 'text.secondary', mb: 1}}>
              Don't have an account?
            </Typography>
            <Link 
              href="/signup" 
              sx={{
                fontWeight: 600,
                textDecoration: 'none',
                color: 'primary.main',
                '&:hover': {
                  textDecoration: 'underline'
                }
              }}
            >
              Create a new account
            </Link>
          </Box>

          <Box sx={{mt: 4, pt: 3, borderTop: '1px solid #e2e8f0', textAlign: 'center'}}>
            <Typography variant="caption" sx={{color: 'text.secondary'}}>
              Demo credentials: test@example.com / password123
            </Typography>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
