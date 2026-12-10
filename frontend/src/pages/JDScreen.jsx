import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';

export const JDScreen = () => {
  const [title, setTitle]   = useState('');
  const [text, setText]     = useState('');
  const [jd, setJD]         = useState(null);
  const [roles, setRoles]   = useState([]);
  const [loading, setLoad]  = useState(false);
  const [err, setErr]       = useState('');
  const navigate = useNavigate();

  const analyze = async () => {
    if (!title.trim() || !text.trim()) { setErr('Enter both a job title and description.'); return; }
    setErr(''); setLoad(true);
    try {
      const jdRes = await api.parseJob(title, text);
      setJD(jdRes);
      localStorage.setItem('job_requirements', JSON.stringify(jdRes.requirements || []));

      const raw = localStorage.getItem('resume_data');
      if (raw) {
        const rd = JSON.parse(raw);
        const cls = await api.classifyRole(rd.claims || []);
        setRoles(cls.roles || []);
      }
    } catch (e) { setErr(e?.response?.data?.detail || 'Analysis failed.'); }
    setLoad(false);
  };

  return (
    <div className="fade-up" style={{ display:'flex', flexDirection:'column', gap:22 }}>
      <div>
        <div className="page-title">JD Intelligence</div>
        <div className="page-sub">Paste a job description — AI extracts every requirement and the ML model predicts your best matching roles.</div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1.1fr 0.9fr', gap:16 }}>
        {/* ── Left: JD input ────────────────────────────────────── */}
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          <input className="glass-input" style={{ fontSize:17, fontWeight:600 }} placeholder="Job Title — e.g. Senior Backend Engineer" value={title} onChange={e=>setTitle(e.target.value)} />
          <textarea className="glass-input" rows={11} style={{ resize:'none' }} placeholder="Paste the full job description here…" value={text} onChange={e=>setText(e.target.value)} />
          {err && <div style={{ color:'#fca5a5', fontSize:13 }}>{err}</div>}
          <button className="btn btn-primary" style={{ justifyContent:'center', padding:'13px 0' }} onClick={analyze} disabled={loading}>
            {loading ? 'Running ML + AI Analysis…' : '⚡ Analyze JD & Predict Roles'}
          </button>
        </div>

        {/* ── Right: ML + Requirements ──────────────────────────── */}
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          {/* ML Role Bars */}
          <div className="glass-card" style={{ padding:'20px 20px' }}>
            <div className="section-head">ML Role Prediction</div>
            {roles.length === 0 ? (
              <div style={{ textAlign:'center', padding:'24px 0', color:'rgba(255,255,255,0.2)', fontSize:12 }}>Roles appear after analysis</div>
            ) : (
              <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
                {roles.slice(0,6).map((r,i) => (
                  <div key={i}>
                    <div style={{ display:'flex', justifyContent:'space-between', fontSize:13, marginBottom:5 }}>
                      <span style={{ fontWeight: i===0?700:400, color: i===0?'#c4b5fd':'rgba(255,255,255,0.55)' }}>{r.role}</span>
                      <span style={{ fontFamily:'monospace', fontSize:11, color: i===0?'#a78bfa':'rgba(255,255,255,0.3)' }}>{(r.confidence*100).toFixed(1)}%</span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width:`${r.confidence*100}%`, background: i===0?'linear-gradient(90deg,#6366f1,#a78bfa)':'rgba(255,255,255,0.18)' }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Requirements */}
          <div className="glass-card" style={{ padding:'20px 20px', flex:1, overflow:'hidden' }}>
            <div className="section-head">Extracted Requirements</div>
            {!jd ? (
              <div style={{ textAlign:'center', padding:'24px 0', color:'rgba(255,255,255,0.2)', fontSize:12 }}>Requirements appear after analysis</div>
            ) : (
              <div style={{ display:'flex', flexDirection:'column', gap:8, maxHeight:280, overflowY:'auto', paddingRight:4 }}>
                {(jd.requirements||[]).map(() => (
                  <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:12, padding:'10px 14px' }}>
                    <div>
                      <div style={{ fontSize:13, fontWeight:500 }}>{r.skill}</div>
                      <div style={{ fontSize:11, color:'rgba(255,255,255,0.35)', marginTop:2 }}>{r.category}</div>
                    </div>
                    <span className={`tag ${r.requirement_type==='REQUIRED'?'tag-red':'tag-blue'}`}>{r.requirement_type}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {jd && (
        <div style={{ display:'flex', justifyContent:'flex-end' }}>
          <button className="btn btn-primary" onClick={() => navigate('/optimize')}>Continue to Optimization →</button>
        </div>
      )}
    </div>
  );
};
