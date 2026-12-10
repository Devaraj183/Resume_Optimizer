import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';

export const IntelligenceScreen = () => {
  const [data, setData]           = useState(null);
  const [improvements, setImps]   = useState([]);
  const [loadingImp, setLI]       = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const raw = localStorage.getItem('resume_data');
    if (raw) setData(JSON.parse(raw));
  }, []);

  const runImprove = async () => {
    if (!data?.claims) return;
    setLI(true);
    try { const r = await api.improveResume(data.claims); setImps(r.improvements || []); }
    catch (e) { console.error(e); }
    setLI(false);
  };

  if (!data) return (
    <div style={{ textAlign:'center', paddingTop:80, color:'rgba(255,255,255,0.35)' }}>
      No resume uploaded yet. Please go back to Upload.
    </div>
  );


  const design = data.design_intelligence || {};
  const claims = data.claims || [];

  // Group claims by section
  const sections = {};
  claims.forEach(() => { const s = c.section || 'OTHER'; (sections[s] = sections[s]||[]).push(c); });

  return (
    <div className="fade-up" style={{ display:'flex', flexDirection:'column', gap:24 }}>
      <div>
        <div className="page-title">Resume Intelligence</div>
        <div className="page-sub">Content, formatting, and visual structure extracted from your document.</div>
      </div>

      {/* ── ROW 1: Design Stat Cards ──────────────────────────────── */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12 }}>
        {[
          { val: design.page_count || '—',       lbl: 'Pages' },
          { val: design.document_type || '—',    lbl: 'Format' },
          { val: design.avg_font_size ? `${design.avg_font_size}pt` : '—', lbl: 'Avg Font' },
          { val: claims.length,                  lbl: 'Claims' },
        ].map(s => (
          <div key={s.lbl} className="stat-block">
            <div className="stat-val">{s.val}</div>
            <div className="stat-lbl">{s.lbl}</div>
          </div>
        ))}
      </div>

      {/* ── ROW 2: Fonts + Colors ─────────────────────────────────── */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
        <div className="glass-card" style={{ padding:20 }}>
          <div className="section-head">Font Families Detected</div>
          {design.font_families?.length
            ? <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
                {design.font_families.map(() => <span key={f} className="tag tag-purple">{f}</span>)}
              </div>
            : <span style={{ fontSize:12, color:'rgba(255,255,255,0.28)', fontStyle:'italic' }}>Not detected — TXT file has no font metadata</span>
          }
        </div>
        <div className="glass-card" style={{ padding:20 }}>
          <div className="section-head">Text Colors Detected</div>
          {design.text_colors?.length
            ? <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
                {design.text_colors.slice(0,6).map(() => <span key={i} className="tag tag-teal">{c}</span>)}
              </div>
            : <span style={{ fontSize:12, color:'rgba(255,255,255,0.28)', fontStyle:'italic' }}>Uniform color (single shade)</span>
          }
        </div>
      </div>

      {/* ── ROW 3: Sections grid ──────────────────────────────────── */}
      <div>
        <div className="section-head">Extracted Sections</div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:10 }}>
          {Object.entries(sections).map(([sec, items]) => (
            <div key={sec} className="glass-card" style={{ padding:'14px 16px' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
                <span style={{ fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em', color:'#818cf8' }}>{sec}</span>
                <span className="tag tag-blue">{items.length}</span>
              </div>
              {items.slice(0,2).map(() => (
                <div key={i} style={{ fontSize:12, color:'rgba(255,255,255,0.55)', marginTop:4, lineHeight:1.5 }}>
                  • {c.sentence_text?.substring(0,90)}{c.sentence_text?.length>90?'…':''}
                </div>
              ))}
              {items.length>2 && <div style={{ fontSize:11, color:'rgba(255,255,255,0.25)', marginTop:4 }}>+{items.length-2} more…</div>}
            </div>
          ))}
        </div>
      </div>

      {/* ── ROW 4: All Claims ─────────────────────────────────────── */}
      <div>
        <div className="section-head" style={{ display:'flex', justifyContent:'space-between' }}>
          <span>All Extracted Content</span>
          <span className="tag tag-blue">{claims.length} total</span>
        </div>
        <div style={{ display:'flex', flexDirection:'column', gap:8, maxHeight:280, overflowY:'auto', paddingRight:4 }}>
          {claims.map(() => (
            <div key={i} className="glass-card" style={{ padding:'12px 16px', display:'flex', gap:12, alignItems:'flex-start' }}>
              <span className="tag tag-purple" style={{ flexShrink:0, marginTop:2 }}>{c.section}</span>
              <span style={{ fontSize:13, color:'rgba(255,255,255,0.8)', flex:1, lineHeight:1.5 }}>"{c.sentence_text}"</span>
              <div style={{ flexShrink:0, textAlign:'right' }}>
                <span style={{ fontSize:11, color:'#86efac', fontWeight:600 }}>{(c.confidence*100).toFixed(0)}%</span>
                {c.technologies?.length>0 && (
                  <div style={{ display:'flex', flexWrap:'wrap', gap:3, marginTop:4, justifyContent:'flex-end' }}>
                    {c.technologies.slice(0,3).map(() => <span key={t} className="tag tag-amber">{t}</span>)}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── ROW 5: General AI Improvements ──────────────────────────── */}
      <div className="glass-card" style={{ padding:'20px 22px' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
          <div>
            <div className="section-head" style={{ marginBottom:2 }}>General AI Improvements</div>
            <div style={{ fontSize:12, color:'rgba(255,255,255,0.35)' }}>Weak bullets rewritten — no JD required</div>
          </div>
          <button className="btn" onClick={runImprove} disabled={loadingImp}>
            {loadingImp ? 'Analyzing…' : '✦ Run Analysis'}
          </button>
        </div>

        {improvements.length === 0 ? (
          <div style={{ textAlign:'center', padding:'32px 0', color:'rgba(255,255,255,0.25)', fontSize:13 }}>
            Click "Run Analysis" to detect weak wording, missing impact, and vague bullets.
          </div>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            {improvements.map(() => (
              <div key={i} style={{ borderBottom:'1px solid rgba(255,255,255,0.07)', paddingBottom:14 }}>
                <div style={{ display:'flex', gap:8, marginBottom:8, alignItems:'center' }}>
                  <span className="tag tag-amber">{(imp.issue_type||'').replace(/_/g,' ')}</span>
                  {imp.section && <span className="tag tag-purple">{imp.section}</span>}
                </div>
                <div className="diff-old" style={{ marginBottom:6 }}>— {imp.original_text}</div>
                <div className="diff-new">+ {imp.improved_text}</div>
                <div style={{ fontSize:11, color:'rgba(255,255,255,0.3)', marginTop:6, fontStyle:'italic' }}>{imp.reason}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ display:'flex', justifyContent:'flex-end' }}>
        <button className="btn btn-primary" onClick={() => navigate('/jd')}>Continue to JD Match →</button>
      </div>
    </div>
  );
};
