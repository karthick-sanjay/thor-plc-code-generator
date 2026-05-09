import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import logo from '../logo.jpeg';

export default function AuthPage() {
  const [params] = useSearchParams();
  const [mode, setMode] = useState(params.get('mode') === 'login' ? 'login' : 'register');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
        toast.success('Welcome back, Commander.');
      } else {
        await register(form.name, form.email, form.password);
        toast.success('THOR AI initialized. Welcome aboard.');
      }
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '2rem', position: 'relative', zIndex: 1
    }}>
      {/* Glow orb */}
      <div style={{
        position: 'fixed', width: 600, height: 600, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(0,212,255,0.04) 0%, transparent 70%)',
        top: '50%', left: '50%', transform: 'translate(-50%,-50%)', pointerEvents: 'none'
      }} />

      <div style={{ width: '100%', maxWidth: 440 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <img src={logo} alt="Logo" style={{ width: 50, height: 50, borderRadius: 6, objectFit: 'contain' }} />
          <h1 style={{ fontFamily: 'Orbitron, monospace', fontSize: '1.5rem', color: '#00d4ff', letterSpacing: '0.15em' }}>THOR AI</h1>
          <p style={{ color: '#8099cc', fontSize: '0.85rem', marginTop: '0.5rem' }}>PLC Intelligence Platform</p>
        </div>

        <div className="space-card" style={{ padding: '2.5rem' }}>
          {/* Tab toggle */}
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem' }}>
            {['login', 'register'].map(m => (
              <button key={m} className={`tab-item ${mode === m ? 'active' : ''}`}
                onClick={() => setMode(m)} style={{ flex: 1, textAlign: 'center' }}>
                {m === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>

          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {mode === 'register' && (
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: '#8099cc', fontFamily: 'Orbitron, monospace', letterSpacing: '0.1em', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Commander Name</label>
                <input className="space-input" name="name" placeholder="Your full name" value={form.name} onChange={handle} required />
              </div>
            )}
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: '#8099cc', fontFamily: 'Orbitron, monospace', letterSpacing: '0.1em', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Email</label>
              <input className="space-input" name="email" type="email" placeholder="you@domain.com" value={form.email} onChange={handle} required />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: '#8099cc', fontFamily: 'Orbitron, monospace', letterSpacing: '0.1em', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Password</label>
              <input className="space-input" name="password" type="password" placeholder="••••••••" value={form.password} onChange={handle} required minLength={6} />
            </div>

            <button className="btn-plasma" type="submit" disabled={loading} style={{ marginTop: '0.5rem', width: '100%', opacity: loading ? 0.7 : 1 }}>
              {loading ? 'Initializing...' : mode === 'login' ? 'Access THOR AI' : 'Initialize Account'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.82rem', color: '#8099cc' }}>
            {mode === 'login' ? "New commander? " : "Already have access? "}
            <span onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
              style={{ color: '#00d4ff', cursor: 'pointer', textDecoration: 'underline' }}>
              {mode === 'login' ? 'Create account' : 'Sign in'}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
