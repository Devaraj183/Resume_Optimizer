import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, X } from 'lucide-react';
import { api } from '../services/api';

export default function Login() {
  const navigate = useNavigate();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    if (!cleanEmail || !cleanPassword) {
      setErrorMessage('Please fill in all fields.');
      return;
    }
    setLoading(true);
    setErrorMessage('');
    try {
      if (mode === 'login') {
        await api.login(cleanEmail, cleanPassword);
      } else {
        await api.register(cleanEmail, cleanPassword, fullName.trim() || cleanEmail.split('@')[0]);
      }
      navigate('/dashboard');
    } catch (err) {
      const status = err?.response?.status;
      const rawMsg = err?.response?.data?.message || err?.response?.data?.detail || err?.response?.data?.error || err?.message;

      if (!err.response) {
        setErrorMessage('Cannot reach server. Please ensure backend is running.');
      } else if (rawMsg && typeof rawMsg === 'string' && rawMsg.toLowerCase().includes('already registered')) {
        setErrorMessage('This email is already registered. Please switch to Sign In below.');
      } else if (rawMsg && typeof rawMsg === 'string' && (rawMsg.toLowerCase().includes('invalid') || rawMsg.toLowerCase().includes('bad credentials'))) {
        setErrorMessage('Incorrect email or password. New user? Click Sign Up below.');
      } else if (typeof rawMsg === 'string' && rawMsg.trim()) {
        setErrorMessage(rawMsg);
      } else if (mode === 'login') {
        setErrorMessage('Incorrect email or password. Switch to Sign Up if you are a new user.');
      } else {
        setErrorMessage('Registration failed. Please check your information.');
      }
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setMode(m => (m === 'login' ? 'register' : 'login'));
    setErrorMessage('');
  };

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      backgroundImage: "url('/engin-akyurt-EyDDczsWhmk-unsplash.jpg')",
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
      fontFamily: "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      position: 'relative',
    }}>

      {/* Close button – back to home */}
      <button
        onClick={() => navigate('/')}
        style={{
          position: 'absolute', top: 24, right: 24,
          background: 'rgba(255,255,255,0.25)', border: 'none',
          borderRadius: '50%', width: 36, height: 36,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', color: '#333', backdropFilter: 'blur(6px)',
        }}
        aria-label="Close"
      >
        <X size={18} />
      </button>

      {/* Glass Card */}
      <div style={{
        background: 'rgba(255,255,255,0.82)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        borderRadius: 20,
        padding: '40px 36px 32px',
        width: 460,
        boxShadow: '0 16px 48px rgba(0,0,0,0.18)',
        border: '1px solid rgba(255,255,255,0.6)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}>

        {/* Icon Badge */}
        <div style={{
          width: 52, height: 52,
          background: 'rgba(240,240,240,0.95)',
          borderRadius: 14,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: 20,
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#222" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
            <polyline points="10 17 15 12 10 7"/>
            <line x1="15" y1="12" x2="3" y2="12"/>
          </svg>
        </div>

        {/* Title & Subtitle */}
        <h2 style={{
          margin: '0 0 6px', fontSize: 22, fontWeight: 700,
          color: '#111', letterSpacing: '-0.02em', textAlign: 'center'
        }}>
          {mode === 'login' ? 'Sign in with email' : 'Create an account'}
        </h2>
        <p style={{
          margin: '0 0 24px', fontSize: 13.5, color: '#666',
          textAlign: 'center', lineHeight: 1.5,
        }}>
          {mode === 'login'
            ? 'Access your CareerGraph dashboard'
            : 'Register to get started for free'}
        </p>

        {/* Error Message */}
        {errorMessage && (
          <div style={{
            width: '100%', marginBottom: 14,
            background: 'rgba(225,6,0,0.08)', border: '1px solid rgba(225,6,0,0.2)',
            borderRadius: 8, padding: '8px 12px',
            color: '#E10600', fontSize: 13, lineHeight: 1.4
          }}>
            {errorMessage}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ width: '100%' }}>

          {/* Full Name – only for register */}
          {mode === 'register' && (
            <div style={{ position: 'relative', marginBottom: 12 }}>
              <input
                type="text"
                placeholder="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                style={inputStyle}
              />
            </div>
          )}

          {/* Email */}
          <div style={{ position: 'relative', marginBottom: 12 }}>
            <span style={iconWrap}><Mail size={15} color="#999" /></span>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{ ...inputStyle, paddingLeft: 36 }}
            />
          </div>

          {/* Password */}
          <div style={{ position: 'relative', marginBottom: 8 }}>
            <span style={iconWrap}><Lock size={15} color="#999" /></span>
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{ ...inputStyle, paddingLeft: 36, paddingRight: 36 }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: 'absolute', right: 10, top: '50%',
                transform: 'translateY(-50%)',
                background: 'transparent', border: 'none',
                cursor: 'pointer', color: '#999', padding: 0,
                display: 'flex', alignItems: 'center',
              }}
              aria-label="Toggle password"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          {/* Forgot Password */}
          {mode === 'login' && (
            <div style={{ textAlign: 'right', marginBottom: 18 }}>
              <span style={{ fontSize: 12.5, color: '#555', cursor: 'pointer' }}
                onClick={() => setErrorMessage('Password reset coming soon.')}>
                Forgot password?
              </span>
            </div>
          )}

          {mode === 'register' && <div style={{ marginBottom: 18 }} />}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%', padding: '12px',
              background: '#10B981', color: '#FFF',
              border: 'none', borderRadius: 8,
              fontWeight: 700, fontSize: 14.5,
              letterSpacing: '0.01em',
              cursor: loading ? 'default' : 'pointer',
              opacity: loading ? 0.7 : 1,
              boxShadow: '0 4px 14px rgba(0,0,0,0.2)',
              transition: 'opacity 0.15s ease',
            }}
          >
            {loading
              ? (mode === 'login' ? 'Signing in…' : 'Creating account…')
              : (mode === 'login' ? 'Sign In' : 'Get Started')}
          </button>
        </form>

        {/* Toggle Mode */}
        <p style={{ marginTop: 20, fontSize: 13, color: '#555', textAlign: 'center' }}>
          {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <span
            onClick={switchMode}
            style={{ color: '#1E293B', fontWeight: 700, cursor: 'pointer', textDecoration: 'underline' }}
          >
            {mode === 'login' ? 'Sign Up' : 'Sign In'}
          </span>
        </p>
      </div>
    </div>
  );
}

// ── Shared Styles ──────────────────────────────────────────────────────────────
const inputStyle = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: 8,
  border: '1px solid rgba(0,0,0,0.12)',
  background: 'rgba(255,255,255,0.7)',
  color: '#111',
  fontSize: 14,
  outline: 'none',
  boxSizing: 'border-box',
};

const iconWrap = {
  position: 'absolute', left: 10,
  top: '50%', transform: 'translateY(-50%)',
  display: 'flex', alignItems: 'center',
};
