import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';

const LANG_LABELS = {
  structured_text: 'ST',
  ladder_logic: 'LD',
  function_block: 'FBD',
  instruction_list: 'IL',
  sequential_function_chart: 'SFC',
};

const LANG_COLORS = {
  structured_text: '#00d4ff',
  ladder_logic: '#9b59ff',
  function_block: '#ff7043',
  instruction_list: '#22c55e',
  sequential_function_chart: '#f59e0b',
};

export default function HistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterLang, setFilterLang] = useState('all');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    axios.get('/api/history').then(r => setHistory(r.data)).catch(() => toast.error('Failed to load history')).finally(() => setLoading(false));
  }, []);

  const deleteEntry = async (id, e) => {
    e.stopPropagation();
    try {
      await axios.delete(`/api/history/${id}`);
      setHistory(h => h.filter(x => x.id !== id));
      if (selected?.id === id) setSelected(null);
      toast.success('Entry deleted');
    } catch { toast.error('Delete failed'); }
  };

  const downloadCode = (entry) => {
    const ext = { structured_text: 'st', ladder_logic: 'txt', function_block: 'st', instruction_list: 'il', sequential_function_chart: 'txt' };
    const blob = new Blob([entry.code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `thor_ai_${entry.language}_${entry.id.slice(0, 8)}.${ext[entry.language] || 'txt'}`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Downloaded!');
  };

  const filtered = history.filter(h => {
    const matchSearch = h.title?.toLowerCase().includes(search.toLowerCase()) || h.prompt?.toLowerCase().includes(search.toLowerCase());
    const matchLang = filterLang === 'all' || h.language === filterLang;
    return matchSearch && matchLang;
  });

  return (
    <div style={{ minHeight: '100vh', position: 'relative', zIndex: 1 }}>
      <Navbar />
      <div style={{ maxWidth: 1400, margin: '0 auto', padding: '5.5rem 1.5rem 3rem' }}>

        <div style={{ marginBottom: '2rem' }}>
          <p style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.7rem', color: '#00d4ff', letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: '0.4rem' }}>Mission Archive</p>
          <h1 style={{ fontFamily: 'Orbitron, monospace', fontSize: '1.6rem', fontWeight: 700 }}>Conversion History</h1>
          <p style={{ color: '#8099cc', marginTop: '0.4rem' }}>{history.length} total conversions logged</p>
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          <input className="space-input" placeholder="🔍  Search history..." value={search} onChange={e => setSearch(e.target.value)}
            style={{ flex: 1, minWidth: 220 }} />
          <select className="space-input" value={filterLang} onChange={e => setFilterLang(e.target.value)}
            style={{ width: 200, cursor: 'pointer' }}>
            <option value="all">All Languages</option>
            <option value="structured_text">Structured Text</option>
            <option value="ladder_logic">Ladder Logic</option>
            <option value="function_block">Function Block</option>
            <option value="instruction_list">Instruction List</option>
            <option value="sequential_function_chart">SFC</option>
          </select>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 1fr' : '1fr', gap: '1.5rem' }}>
          {/* List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {loading ? (
              <div style={{ textAlign: 'center', padding: '4rem' }}><div className="orbit-spinner" style={{ margin: '0 auto' }} /></div>
            ) : filtered.length === 0 ? (
              <div className="space-card" style={{ padding: '4rem', textAlign: 'center', color: '#8099cc' }}>
                <p style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🛸</p>
                <p style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.85rem' }}>{search ? 'No results found' : 'No history yet'}</p>
              </div>
            ) : filtered.map(h => (
              <div key={h.id} className="space-card" onClick={() => setSelected(h)}
                style={{ padding: '1.25rem 1.5rem', cursor: 'pointer', transition: 'all 0.2s',
                  borderColor: selected?.id === h.id ? 'rgba(0,212,255,0.4)' : 'rgba(0,212,255,0.08)',
                  background: selected?.id === h.id ? 'rgba(0,212,255,0.06)' : 'var(--space-card)'
                }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.4rem' }}>
                      <span style={{
                        padding: '0.15rem 0.6rem', borderRadius: 100, fontSize: '0.62rem',
                        fontFamily: 'Orbitron, monospace', letterSpacing: '0.08em',
                        background: `${LANG_COLORS[h.language]}15`,
                        border: `1px solid ${LANG_COLORS[h.language]}40`,
                        color: LANG_COLORS[h.language]
                      }}>{LANG_LABELS[h.language]}</span>
                      {h.inputMethod === 'voice' && <span style={{ fontSize: '0.7rem', color: '#8099cc' }}>🎙️ Voice</span>}
                    </div>
                    <p style={{ fontSize: '0.88rem', color: '#e8f0ff', marginBottom: '0.3rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h.title}</p>
                    <p style={{ fontSize: '0.72rem', color: '#4a5c80' }}>{new Date(h.createdAt).toLocaleString()}</p>
                  </div>
                  <div style={{ display: 'flex', gap: '0.4rem', flexShrink: 0 }}>
                    <button onClick={(e) => { e.stopPropagation(); downloadCode(h); }}
                      style={{ background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 4, color: '#00d4ff', cursor: 'pointer', padding: '0.35rem 0.6rem', fontSize: '0.75rem' }}>⬇</button>
                    <button onClick={(e) => deleteEntry(h.id, e)}
                      style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 4, color: '#ef4444', cursor: 'pointer', padding: '0.35rem 0.6rem', fontSize: '0.75rem' }}>✕</button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Detail panel */}
          {selected && (
            <div className="space-card fade-in" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', maxHeight: '80vh' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div>
                  <p style={{ fontSize: '0.7rem', color: '#8099cc', fontFamily: 'Orbitron, monospace', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Code Preview</p>
                  <p style={{ fontSize: '0.72rem', color: '#22c55e', marginTop: '0.2rem' }}>✓ IEC 61131-3</p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn-plasma" onClick={() => downloadCode(selected)} style={{ padding: '0.4rem 1rem', fontSize: '0.62rem' }}>⬇ Download</button>
                  <button className="btn-ghost" onClick={() => setSelected(null)} style={{ padding: '0.4rem 0.75rem', fontSize: '0.62rem' }}>✕</button>
                </div>
              </div>
              <p style={{ fontSize: '0.85rem', color: '#8099cc', marginBottom: '1rem', lineHeight: 1.5 }}>{selected.prompt}</p>
              <pre className="code-block" style={{ flex: 1, overflow: 'auto', fontSize: '0.78rem' }}>{selected.code}</pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
