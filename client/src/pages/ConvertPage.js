import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';

const LANGUAGES = [
  { id: 'structured_text', label: 'Structured Text', short: 'ST', ext: 'st' },
  { id: 'ladder_logic', label: 'Ladder Logic', short: 'LD', ext: 'txt' },
  { id: 'function_block', label: 'Function Block', short: 'FBD', ext: 'st' },
  { id: 'instruction_list', label: 'Instruction List', short: 'IL', ext: 'il' },
  { id: 'sequential_function_chart', label: 'Seq. Function Chart', short: 'SFC', ext: 'txt' },
];

const EXAMPLES = [
  'Control a conveyor belt motor that starts when a start button is pressed and stops when a stop button is pressed or an emergency stop is activated. Include overload protection.',
  'Monitor a temperature sensor. If temperature exceeds 85°C, turn off the heater and activate an alarm. Reset alarm when temperature drops below 70°C.',
  'Control a traffic light system with 3 lights (Red, Yellow, Green). Red stays on for 30 seconds, Green for 25 seconds, Yellow for 5 seconds. Cycle continuously.',
  'Implement a batch mixing process: Fill tank to 500L, mix for 10 minutes, heat to 75°C, hold for 5 minutes, then drain. Log each step.',
];

export default function ConvertPage() {
  const [prompt, setPrompt] = useState('');
  const [language, setLanguage] = useState('structured_text');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [inputMethod, setInputMethod] = useState('text');
  const [charCount, setCharCount] = useState(0);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  useEffect(() => { setCharCount(prompt.length); }, [prompt]);

  const convert = async () => {
    if (!prompt.trim()) { toast.error('Please enter a description first.'); return; }
    setLoading(true);
    setResult('');
    try {
      const res = await axios.post('/api/convert', { prompt, language, inputMethod });
      setResult(res.data.code);
      toast.success('Code generated successfully!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Conversion failed');
    } finally {
      setLoading(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRecorderRef.current = mr;
      audioChunksRef.current = [];

      mr.ondataavailable = e => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mr.onstop = async () => {
        stream.getTracks().forEach(t => t.stop());
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        await transcribeAudio(audioBlob);
      };

      mr.start();
      setRecording(true);
      toast('Recording... Click stop when done.', { icon: '🔴' });
    } catch {
      toast.error('Microphone access denied');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  };

  const transcribeAudio = async (audioBlob) => {
    setTranscribing(true);
    toast('Transcribing your voice...', { icon: '⚡' });
    try {
      const token = localStorage.getItem('thor_token');
      const formData = new FormData();
      formData.append('audio', audioBlob, 'audio.webm');

      const response = await fetch('http://localhost:5000/api/voice', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });

      const data = await response.json();
      if (data.success && data.transcript) {
        setPrompt(data.transcript);
        setInputMethod('voice');
        toast.success('Voice transcribed successfully!');
      } else {
        toast.error('Transcription failed: ' + (data.error || 'Unknown error'));
      }
    } catch (e) {
      console.error('Transcription error:', e);
      toast.error('Transcription failed. Check server logs.');
    } finally {
      setTranscribing(false);
    }
  };

  const downloadCode = () => {
    if (!result) return;
    const lang = LANGUAGES.find(l => l.id === language);
    const blob = new Blob([result], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `thor_ai_${language}_${Date.now()}.${lang.ext}`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('File downloaded!');
  };

  const copyCode = () => {
    navigator.clipboard.writeText(result);
    toast.success('Copied to clipboard!');
  };

  const micButtonLabel = () => {
    if (transcribing) return '⚡ Transcribing...';
    if (recording) return '⏹ Stop';
    return '🎙️ Voice';
  };

  return (
    <div style={{ minHeight: '100vh', position: 'relative', zIndex: 1 }}>
      <Navbar />
      <div style={{ maxWidth: 1400, margin: '0 auto', padding: '5.5rem 1.5rem 3rem' }}>

        {/* Header */}
        <div style={{ marginBottom: '2rem' }}>
          <p style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.7rem', color: '#00d4ff', letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: '0.4rem' }}>Conversion Engine</p>
          <h1 style={{ fontFamily: 'Orbitron, monospace', fontSize: '1.6rem', fontWeight: 700 }}>NL → PLC Converter</h1>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>

          {/* LEFT PANEL */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

            {/* Language selector */}
            <div className="space-card" style={{ padding: '1.25rem' }}>
              <p style={{ fontSize: '0.7rem', color: '#8099cc', fontFamily: 'Orbitron, monospace', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '0.75rem' }}>Target Language</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {LANGUAGES.map(l => (
                  <button key={l.id} className={`tab-item ${language === l.id ? 'active' : ''}`}
                    onClick={() => setLanguage(l.id)}>
                    <span style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.65rem' }}>{l.short}</span>
                  </button>
                ))}
              </div>
              <p style={{ fontSize: '0.78rem', color: '#4a5c80', marginTop: '0.75rem' }}>
                Selected: <span style={{ color: '#00d4ff' }}>{LANGUAGES.find(l => l.id === language)?.label}</span>
              </p>
            </div>

            {/* Text input */}
            <div className="space-card" style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <p style={{ fontSize: '0.7rem', color: '#8099cc', fontFamily: 'Orbitron, monospace', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Describe Your Logic</p>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.7rem', color: '#4a5c80' }}>{charCount} chars</span>
                  <button
                    onClick={recording ? stopRecording : startRecording}
                    disabled={transcribing}
                    style={{
                      background: recording ? 'rgba(239,68,68,0.15)' : transcribing ? 'rgba(155,89,255,0.15)' : 'rgba(0,212,255,0.08)',
                      border: `1px solid ${recording ? 'rgba(239,68,68,0.4)' : transcribing ? 'rgba(155,89,255,0.4)' : 'rgba(0,212,255,0.2)'}`,
                      borderRadius: 4,
                      color: recording ? '#ef4444' : transcribing ? '#9b59ff' : '#00d4ff',
                      cursor: transcribing ? 'not-allowed' : 'pointer',
                      padding: '0.3rem 0.75rem', fontSize: '0.7rem', fontFamily: 'Orbitron, monospace',
                      display: 'flex', alignItems: 'center', gap: '0.4rem',
                      animation: recording ? 'pulse-dot 1s infinite' : 'none'
                    }}>
                    {micButtonLabel()}
                  </button>
                </div>
              </div>
              <textarea
                className="space-input"
                value={prompt}
                onChange={e => setPrompt(e.target.value)}
                placeholder={"Describe your PLC automation logic in plain English...\n\nExample: Control a motor that starts on button press and stops after 30 seconds or when stop button is pressed."}
                style={{ flex: 1, minHeight: 220, resize: 'vertical', fontFamily: 'Exo 2, sans-serif', lineHeight: 1.7 }}
              />
              <button
                className="btn-plasma"
                onClick={convert}
                disabled={loading}
                style={{ marginTop: '1rem', width: '100%', opacity: loading ? 0.7 : 1, fontSize: '0.78rem', padding: '0.85rem' }}>
                {loading ? '⚡ Generating Code...' : '⚡ Generate PLC Code'}
              </button>
            </div>

            {/* Examples */}
            <div className="space-card" style={{ padding: '1.25rem' }}>
              <p style={{ fontSize: '0.7rem', color: '#8099cc', fontFamily: 'Orbitron, monospace', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '0.75rem' }}>Quick Examples</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {EXAMPLES.map((ex, i) => (
                  <button key={i} onClick={() => { setPrompt(ex); setInputMethod('text'); }}
                    style={{
                      background: 'transparent', border: '1px solid rgba(0,212,255,0.08)',
                      borderRadius: 4, color: '#8099cc', cursor: 'pointer', padding: '0.6rem 0.75rem',
                      fontSize: '0.78rem', textAlign: 'left', transition: 'all 0.2s', lineHeight: 1.4,
                      fontFamily: 'Exo 2, sans-serif'
                    }}
                    onMouseEnter={e => { e.target.style.borderColor = 'rgba(0,212,255,0.25)'; e.target.style.color = '#e8f0ff'; }}
                    onMouseLeave={e => { e.target.style.borderColor = 'rgba(0,212,255,0.08)'; e.target.style.color = '#8099cc'; }}>
                    {ex.substring(0, 80)}...
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT PANEL */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="space-card" style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div>
                  <p style={{ fontSize: '0.7rem', color: '#8099cc', fontFamily: 'Orbitron, monospace', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Generated Code</p>
                  {result && <p style={{ fontSize: '0.72rem', color: '#22c55e', marginTop: '0.25rem' }}>✓ IEC 61131-3 Compliant</p>}
                </div>
                {result && (
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button className="btn-ghost" onClick={copyCode} style={{ padding: '0.4rem 0.9rem', fontSize: '0.62rem' }}>📋 Copy</button>
                    <button className="btn-plasma" onClick={downloadCode} style={{ padding: '0.4rem 0.9rem', fontSize: '0.62rem' }}>⬇ Download</button>
                  </div>
                )}
              </div>

              {loading ? (
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1.5rem', minHeight: 400 }}>
                  <div className="orbit-spinner" style={{ width: 56, height: 56 }} />
                  <div style={{ textAlign: 'center' }}>
                    <p style={{ color: '#00d4ff', fontFamily: 'Orbitron, monospace', fontSize: '0.8rem', letterSpacing: '0.1em' }}>THOR AI Processing</p>
                    <p style={{ color: '#8099cc', fontSize: '0.8rem', marginTop: '0.4rem' }}>Analyzing logic patterns...</p>
                  </div>
                </div>
              ) : result ? (
                <pre className="code-block" style={{ flex: 1, minHeight: 400 }}>{result}</pre>
              ) : (
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 400, color: '#4a5c80', textAlign: 'center' }}>
                  <div style={{ fontSize: '4rem', marginBottom: '1.5rem', opacity: 0.3 }}>⚙️</div>
                  <p style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.8rem', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>Awaiting Command</p>
                  <p style={{ fontSize: '0.82rem' }}>Describe your automation logic and click Generate.</p>
                </div>
              )}
            </div>

            {/* Info panel */}
            <div className="space-card" style={{ padding: '1.25rem' }}>
              <p style={{ fontSize: '0.7rem', color: '#8099cc', fontFamily: 'Orbitron, monospace', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '0.75rem' }}>IEC 61131-3 Standards</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                {[
                  { name: 'ST', desc: 'Structured Text' },
                  { name: 'LD', desc: 'Ladder Diagram' },
                  { name: 'FBD', desc: 'Function Block Diagram' },
                  { name: 'IL', desc: 'Instruction List' },
                  { name: 'SFC', desc: 'Sequential Function Chart' },
                  { name: 'CFC', desc: 'Continuous Flow Chart' },
                ].map(s => (
                  <div key={s.name} style={{ padding: '0.5rem 0.75rem', background: 'rgba(0,212,255,0.04)', borderRadius: 4, border: '1px solid rgba(0,212,255,0.06)' }}>
                    <span style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.65rem', color: '#00d4ff' }}>{s.name}</span>
                    <span style={{ fontSize: '0.7rem', color: '#8099cc', marginLeft: '0.5rem' }}>{s.desc}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}