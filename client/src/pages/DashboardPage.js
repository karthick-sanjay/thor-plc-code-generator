import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

const LANG_LABELS = {
  structured_text: 'Structured Text',
  ladder_logic: 'Ladder Logic',
  function_block: 'Function Block',
  instruction_list: 'Instruction List',
  sequential_function_chart: 'SFC',
};

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/history').then(r => setHistory(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const stats = {
    total: history.length,
    st: history.filter(h => h.language === 'structured_text').length,
    ll: history.filter(h => h.language === 'ladder_logic').length,
    voice: history.filter(h => h.inputMethod === 'voice').length,
  };

  const recent = history.slice(0, 5);

  return (
    <div style={{ minHeight: '100vh', position: 'relative', zIndex: 1 }}>
      <Navbar />
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '5.5rem 1.5rem 3rem' }}>

        {/* Header */}
        <div style={{ marginBottom: '2.5rem' }}>
          <p style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.7rem', color: '#00d4ff', letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
            Mission Control
          </p>
          <h1 style={{ fontFamily: 'Orbitron, monospace', fontSize: '1.8rem', fontWeight: 700 }}>
            Welcome back, <span style={{ color: '#00d4ff' }}>{user?.name?.split(' ')[0]}</span>
          </h1>
          <p style={{ color: '#8099cc', marginTop: '0.5rem' }}>THOR AI is online and ready for your commands.</p>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2.5rem' }}>
          {[
            { label: 'Total Conversions', value: stats.total, color: '#00d4ff' },
            { label: 'Structured Text', value: stats.st, color: '#9b59ff' },
            { label: 'Ladder Logic', value: stats.ll, color: '#ff7043' },
            { label: 'Voice Inputs', value: stats.voice, color: '#22c55e' },
          ].map((s, i) => (
            <div key={i} className="space-card" style={{ padding: '1.5rem' }}>
              <p style={{ fontSize: '0.7rem', color: '#8099cc', fontFamily: 'Orbitron, monospace', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '0.75rem' }}>{s.label}</p>
              <p style={{ fontSize: '2.5rem', fontWeight: 700, color: s.color, fontFamily: 'Orbitron, monospace' }}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Quick Action */}
        <div className="space-card" style={{ padding: '2.5rem', marginBottom: '2.5rem', textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚡</div>
          <h2 style={{ fontFamily: 'Orbitron, monospace', fontSize: '1.1rem', color: '#fff', marginBottom: '0.75rem' }}>Start a New Conversion</h2>
          <p style={{ color: '#8099cc', marginBottom: '1.5rem', fontSize: '0.9rem' }}>Describe your automation logic in plain English or use your voice.</p>
          <button className="btn-plasma" onClick={() => navigate('/convert')} style={{ padding: '0.9rem 2.5rem' }}>
            Open Converter
          </button>
        </div>

        {/* Recent History */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h2 style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.9rem', color: '#00d4ff', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Recent Activity</h2>
            <button className="btn-ghost" onClick={() => navigate('/history')} style={{ fontSize: '0.6rem', padding: '0.4rem 1rem' }}>View All</button>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '3rem' }}><div className="orbit-spinner" style={{ margin: '0 auto' }} /></div>
          ) : recent.length === 0 ? (
            <div className="space-card" style={{ padding: '3rem', textAlign: 'center', color: '#8099cc' }}>
              <p style={{ fontSize: '2rem', marginBottom: '1rem' }}>🛸</p>
              <p>No conversions yet. Launch your first mission!</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {recent.map(h => (
                <div key={h.id} className="space-card" style={{ padding: '1.25rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
                  onClick={() => navigate('/history')}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: '0.9rem', color: '#e8f0ff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginBottom: '0.3rem' }}>{h.title}</p>
                    <p style={{ fontSize: '0.75rem', color: '#8099cc' }}>{new Date(h.createdAt).toLocaleString()} · {h.inputMethod === 'voice' ? '🎙️ Voice' : '⌨️ Text'}</p>
                  </div>
                  <span style={{
                    marginLeft: '1rem', padding: '0.25rem 0.75rem', borderRadius: 100, fontSize: '0.65rem',
                    fontFamily: 'Orbitron, monospace', letterSpacing: '0.08em', textTransform: 'uppercase',
                    background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.2)', color: '#00d4ff', whiteSpace: 'nowrap'
                  }}>{LANG_LABELS[h.language] || h.language}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
