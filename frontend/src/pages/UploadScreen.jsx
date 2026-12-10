import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';

export const UploadScreen = () => {
  const [file, setFile]       = useState(null);
  const [dragging, setDrag]   = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const navigate = useNavigate();

  const accept = () => {
    const ext = f.name.split('.').pop()?.toLowerCase();
    if (!['pdf','docx','doc','txt'].includes(ext||'')) { setError('Please upload PDF, DOCX, or TXT'); return; }
    setError(''); setFile(f);
  };

  const handleDrop = () => { e.preventDefault(); setDrag(false); if(e.dataTransfer.files[0]) accept(e.dataTransfer.files[0]); };

  const run = async () => {
    if(!file) return;
    setLoading(true); setError('');
    try {
      const data = await api.uploadResume(file);
      localStorage.setItem('resume_data', JSON.stringify(data));
      navigate('/intelligence');
    } catch (e) { setError(e?.response?.data?.detail || 'Upload failed. Is the ML server running on port 8000?'); }
    setLoading(false);
  };

  return (
    <div className="fade-up" style={{ maxWidth: 560, margin: '0 auto' }}>
      <div className="page-title">Upload Resume</div>
      <div className="page-sub">We extract fonts, colors, sizes, and every piece of content from your document.</div>

      {/* Drop zone */}
      <div
        className={`dropzone${dragging ? ' drag' : ''}`}
        style={{ margin: '28px 0', padding: '52px 24px', textAlign: 'center' }}
        onClick={() => document.getElementById('fi')?.click()}
        onDragOver={e => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={handleDrop}
      >
        <input id="fi" type="file" accept=".pdf,.docx,.doc,.txt" style={{ display:'none' }} onChange={e => e.target.files?.[0] && accept(e.target.files[0])} />
        {file ? (
          <>
            <div style={{ fontSize: 44, marginBottom: 12 }}>📄</div>
            <div style={{ fontWeight: 600, fontSize: 16 }}>{file.name}</div>
            <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 12, marginTop: 6 }}>{(file.size/1024).toFixed(1)} KB — click Analyze below</div>
          </>
        ) : (
          <>
            <div style={{ fontSize: 44, marginBottom: 12, opacity: 0.35 }}>⬆️</div>
            <div style={{ fontWeight: 600, opacity: 0.7 }}>Drag &amp; drop your resume here</div>
            <div style={{ fontSize: 12, opacity: 0.4, marginTop: 6 }}>PDF · DOCX · TXT · up to 10 MB</div>
          </>
        )}
      </div>

      {/* What we extract */}
      <div className="glass-card" style={{ padding: '20px 22px', marginBottom: 24 }}>
        <div className="section-head">What gets extracted</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 16px', fontSize: 13 }}>
          {['Font family & size','Text colors per section','Heading hierarchy','Bullet point styles','Work experience','Education & certifications','Skills & technologies','Section ordering'].map(x => (
            <div key={x} style={{ display:'flex', alignItems:'center', gap:8, color:'rgba(255,255,255,0.7)' }}>
              <span style={{ width:6, height:6, borderRadius:'50%', background:'#818cf8', flexShrink:0 }} />
              {x}
            </div>
          ))}
        </div>
      </div>

      {error && <div style={{ color:'#fca5a5', fontSize:13, marginBottom:14 }}>{error}</div>}

      <button className={`btn btn-primary`} style={{ width:'100%', justifyContent:'center', padding:'14px 0', fontSize:15 }} onClick={run} disabled={!file||loading}>
        {loading ? <><span style={{width:16,height:16,border:'2px solid rgba(255,255,255,0.3)',borderTopColor:'#fff',borderRadius:'50%'}} className="spin"/>&nbsp;Analyzing…</> : 'Analyze Resume'}
      </button>
    </div>
  );
};
