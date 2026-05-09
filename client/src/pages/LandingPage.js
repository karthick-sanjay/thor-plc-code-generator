import React from 'react';
import { useNavigate } from 'react-router-dom';

const FEATURES = [
  { icon: '⚡', title: 'Structured Text', desc: 'Generate IEC 61131-3 ST code from plain English descriptions instantly.' },
  { icon: '🔗', title: 'Ladder Logic', desc: 'Convert natural language to ladder diagram representations with IL equivalent.' },
  { icon: '📦', title: 'Function Blocks', desc: 'Auto-generate FBD with proper VAR declarations and block connections.' },
  { icon: '🔁', title: 'SFC Charts', desc: 'Sequential Function Chart generation for complex state machine logic.' },
  { icon: '🎙️', title: 'Voice Input', desc: 'Speak your requirements directly — THOR AI transcribes and converts.' },
  { icon: '📥', title: 'Export Ready', desc: 'Download .st, .il, or .txt files ready for your PLC IDE.' },
];

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div style={{ minHeight: '100vh', position: 'relative', zIndex: 1 }}>
      {/* Hero */}
      <div style={{ textAlign: 'center', padding: '10rem 1.5rem 6rem', maxWidth: 900, margin: '0 auto' }}>
        <div style={{
          display: 'inline-block', background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.2)',
          borderRadius: 100, padding: '0.4rem 1.2rem', marginBottom: '2rem',
          fontFamily: 'Orbitron, monospace', fontSize: '0.65rem', letterSpacing: '0.2em', color: '#00d4ff',
          textTransform: 'uppercase'
        }}>
          IEC 61131-3 Compliant · AI Powered · Voice Ready
        </div>

        <h1 style={{ fontFamily: 'Orbitron, monospace', fontSize: 'clamp(2.5rem, 6vw, 5rem)', fontWeight: 900, lineHeight: 1.1, marginBottom: '1.5rem' }}>
          <span style={{ color: '#fff' }}>SPEAK TO YOUR </span>
          <span className="glow-text" style={{ color: '#00d4ff' }}>PLC</span>
        </h1>

        <p style={{ fontSize: '1.15rem', color: '#8099cc', lineHeight: 1.8, marginBottom: '3rem', maxWidth: 600, margin: '0 auto 3rem' }}>
          THOR AI converts natural language into professional PLC code — Structured Text, Ladder Logic, FBD, SFC, and IL. Just describe what you need.
        </p>

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button className="btn-plasma" onClick={() => navigate('/auth')} style={{ padding: '1rem 2.5rem', fontSize: '0.8rem' }}>
            Launch THOR AI
          </button>
          <button className="btn-ghost" onClick={() => navigate('/auth?mode=login')} style={{ padding: '1rem 2.5rem' }}>
            Sign In
          </button>
        </div>
      </div>

      {/* Features */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '4rem 1.5rem' }}>
        <h2 style={{ textAlign: 'center', fontFamily: 'Orbitron, monospace', fontSize: '1.4rem', color: '#00d4ff', marginBottom: '3rem', letterSpacing: '0.1em' }}>
          CAPABILITIES
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {FEATURES.map((f, i) => (
            <div key={i} className="space-card" style={{ padding: '2rem' }}>
              <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>{f.icon}</div>
              <h3 style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.85rem', color: '#00d4ff', letterSpacing: '0.1em', marginBottom: '0.75rem', textTransform: 'uppercase' }}>{f.title}</h3>
              <p style={{ color: '#8099cc', lineHeight: 1.7, fontSize: '0.9rem' }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div style={{ textAlign: 'center', padding: '6rem 1.5rem', borderTop: '1px solid rgba(0,212,255,0.08)' }}>
        <h2 style={{ fontFamily: 'Orbitron, monospace', fontSize: '2rem', marginBottom: '1.5rem' }}>Ready to transform automation?</h2>
        <button className="btn-plasma" onClick={() => navigate('/auth')} style={{ padding: '1rem 3rem', fontSize: '0.8rem' }}>
          Get Started — Free
        </button>
      </div>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid rgba(0,212,255,0.08)', padding: '2rem', textAlign: 'center', color: '#4a5c80', fontSize: '0.8rem', fontFamily: 'Orbitron, monospace', letterSpacing: '0.1em' }}>
        THOR AI © 2025 · IEC 61131-3 PLC Intelligence Platform
      </footer>
    </div>
  );
}
