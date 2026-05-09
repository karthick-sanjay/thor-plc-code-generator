import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      await axios.put('/api/user/me', { name });
      toast.success('Profile updated');
    } catch { toast.error('Update failed'); }
    finally { setSaving(false); }
  };

  const PLAN_FEATURES = [
    { label: 'Conversions / month', free: '50', pro: 'Unlimited' },
    { label: 'Voice input', free: '✓', pro: '✓' },
    { label: 'All 5 PLC languages', free: '✓', pro: '✓' },
    { label: 'Download code files', free: '✓', pro: '✓' },
    { label: 'Priority AI processing', free: '—', pro: '✓' },
    { label: 'API access', free: '—', pro: '✓' },
    { label: 'Custom templates', free: '—', pro: '✓' },
  ];

  return (
    <div style={{ minHeight: '100vh', position: 'relative', zIndex: 1 }}>
      <Navbar />
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '5.5rem 1.5rem 3rem' }}>

        <div style={{ marginBottom: '2rem' }}>
          <p style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.7rem', color: '#00d4ff', letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: '0.4rem' }}>Commander Profile</p>
          <h1 style={{ fontFamily: 'Orbitron, monospace', fontSize: '1.6rem', fontWeight: 700 }}>Account Settings</h1>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>

          {/* Profile Card */}
          <div className="space-card" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '2rem' }}>
              <div style={{
                width: 64, height: 64, borderRadius: '50%',
                background: 'linear-gradient(135deg, #00d4ff, #9b59ff)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.5rem', fontWeight: 700, fontFamily: 'Orbitron, monospace', color: 'white',
                boxShadow: '0 0 24px rgba(0,212,255,0.3)'
              }}>
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <p style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.95rem', fontWeight: 600 }}>{user?.name}</p>
                <p style={{ color: '#8099cc', fontSize: '0.82rem' }}>{user?.email}</p>
                <span style={{
                  display: 'inline-block', marginTop: '0.35rem',
                  padding: '0.2rem 0.7rem', borderRadius: 100, fontSize: '0.62rem',
                  fontFamily: 'Orbitron, monospace', letterSpacing: '0.1em', textTransform: 'uppercase',
                  background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.3)', color: '#00d4ff'
                }}>Free Plan</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.7rem', color: '#8099cc', fontFamily: 'Orbitron, monospace', letterSpacing: '0.1em', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Commander Name</label>
                <input className="space-input" value={name} onChange={e => setName(e.target.value)} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.7rem', color: '#8099cc', fontFamily: 'Orbitron, monospace', letterSpacing: '0.1em', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Email Address</label>
                <input className="space-input" value={user?.email} disabled style={{ opacity: 0.5, cursor: 'not-allowed' }} />
              </div>
              <button className="btn-plasma" onClick={save} disabled={saving} style={{ width: '100%' }}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>

          {/* Plan Comparison */}
          <div className="space-card" style={{ padding: '2rem' }}>
            <p style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.75rem', color: '#00d4ff', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '1.5rem' }}>Plan Comparison</p>

            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'left', padding: '0.5rem 0', color: '#8099cc', fontWeight: 500, fontFamily: 'Exo 2, sans-serif' }}>Feature</th>
                  <th style={{ textAlign: 'center', padding: '0.5rem', color: '#00d4ff', fontFamily: 'Orbitron, monospace', fontSize: '0.65rem', letterSpacing: '0.1em' }}>FREE</th>
                  <th style={{ textAlign: 'center', padding: '0.5rem', color: '#9b59ff', fontFamily: 'Orbitron, monospace', fontSize: '0.65rem', letterSpacing: '0.1em' }}>PRO</th>
                </tr>
              </thead>
              <tbody>
                {PLAN_FEATURES.map((f, i) => (
                  <tr key={i} style={{ borderTop: '1px solid rgba(0,212,255,0.06)' }}>
                    <td style={{ padding: '0.65rem 0', color: '#8099cc' }}>{f.label}</td>
                    <td style={{ textAlign: 'center', padding: '0.65rem', color: f.free === '—' ? '#4a5c80' : '#e8f0ff' }}>{f.free}</td>
                    <td style={{ textAlign: 'center', padding: '0.65rem', color: f.pro === '—' ? '#4a5c80' : '#bb80ff' }}>{f.pro}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <button className="btn-plasma" style={{ width: '100%', marginTop: '1.5rem', background: 'linear-gradient(135deg, #9b59ff, #6d28d9)' }}>
              Upgrade to Pro — Coming Soon
            </button>
          </div>

          {/* Danger Zone */}
          <div className="space-card" style={{ padding: '1.5rem', gridColumn: '1 / -1', borderColor: 'rgba(239,68,68,0.15)' }}>
            <p style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.7rem', color: '#ef4444', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '1rem' }}>Danger Zone</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ fontSize: '0.88rem', color: '#e8f0ff', marginBottom: '0.25rem' }}>Sign out of THOR AI</p>
                <p style={{ fontSize: '0.78rem', color: '#8099cc' }}>You'll need to log back in to access your conversions.</p>
              </div>
              <button onClick={logout} style={{
                background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
                borderRadius: 4, color: '#ef4444', cursor: 'pointer',
                padding: '0.6rem 1.5rem', fontSize: '0.7rem', fontFamily: 'Orbitron, monospace',
                letterSpacing: '0.1em', textTransform: 'uppercase', transition: 'all 0.2s'
              }}>Sign Out</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
