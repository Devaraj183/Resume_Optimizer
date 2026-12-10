import React, { useState } from 'react';
import { api } from '../services/api';


export const OptimizationScreen = () => {
  const [bullets, setBullets]   = useState([]);
  const [blocked, setBlocked]   = useState(0);
  const [approved, setApproved] = useState<Set<string>>(new Set());
  const [rejected, setRejected] = useState<Set<string>>(new Set());
  const [loading, setLoading]   = useState(false);
  const [err, setErr]           = useState('');
  const [applied, setApplied]   = useState(false);

  const generate = async () => {
    const rRaw = localStorage.getItem('resume_data');
    const qRaw = localStorage.getItem('job_requirements');
    if (!rRaw || !qRaw) { setErr('Complete Upload and JD Match steps first.'); return; }
    setLoading(true); setErr('');
    try {
      const rd = JSON.parse(rRaw);
      const reqs = JSON.parse(qRaw);
      const match = await api.evaluateMatch(rd.claims, rd.all_skills || [], reqs);
      const opt   = await api.optimizeResume(rd.claims, match.match_results || []);
      setBullets((opt.optimized_bullets||[]).filter(() => b.validation_status !== 'PASSTHROUGH'));
      setBlocked(opt.blocked_count || 0);
    } catch (e) { setErr(e?.response?.data?.detail || 'Optimization failed.'); }
    setLoading(false);
  };

  const toggle = (id, type: 'a' | 'r') => {
    const a = new Set(approved);
    const r = new Set(rejected);
    if (type === 'a') {
      if (a.has(id)) { a.delete(id); } else { a.add(id); r.delete(id); }
    } else {
      if (r.has(id)) { r.delete(id); } else { r.add(id); a.delete(id); }
    }
    setApproved(a); setRejected(r);
  };


  return (
    <div className="fade-up" style={{ display:'flex', flexDirection:'column', gap:22 }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-end' }}>
        <div>
          <div className="page-title">JD-Aware Optimization</div>
          <div className="page-sub">AI rewrites your bullets for the target role. You review every single change.</div>
        </div>
        {bullets.length>0 && !applied && (
          <button className="btn btn-success" onClick={()=>setApplied(true)} disabled={approved.size===0}>
            ✓ Apply {approved.size} Changes
          </button>
        )}
        {applied && <span className="tag tag-green" style={{ fontSize:13, padding:'8px 16px' }}>✓ Changes Applied</span>}
      </div>

      {/* No bullets yet */}
      {bullets.length===0 && !loading && (
        <div className="glass-card" style={{ padding:'60px 32px', textAlign:'center' }}>
          <div style={{ fontSize:48, marginBottom:16 }}>✨</div>
          <div style={{ fontSize:18, fontWeight:600, marginBottom:8 }}>Ready to optimize</div>
          <div style={{ fontSize:13, color:'rgba(255,255,255,0.4)', maxWidth:400, margin:'0 auto 28px', lineHeight:1.7 }}>
            We compare every resume claim against the JD, rewrite weak bullets with professional language via AI, and <strong style={{ color:'#fca5a5' }}>block any hallucinated content automatically</strong>.
          </div>
          {err && <div style={{ color:'#fca5a5', fontSize:13, marginBottom:16 }}>{err}</div>}
          <button className="btn btn-primary" onClick={generate} style={{ padding:'13px 36px' }}>
            ✦ Generate Optimization Plan
          </button>
        </div>
      )}

      {loading && (
        <div className="glass-card" style={{ padding:'60px 32px', textAlign:'center' }}>
          <div style={{ fontSize:13, color:'rgba(255,255,255,0.45)' }}>Matching evidence · Rewriting bullets · Checking for hallucinations…</div>
        </div>
      )}

      {/* Summary */}
      {bullets.length>0 && (
        <>
          <div style={{ display:'flex', gap:10, alignItems:'center', flexWrap:'wrap' }}>
            <span className="tag tag-purple">{bullets.length} suggestions</span>
            <span className="tag tag-green">{approved.size} approved</span>
            <span className="tag tag-red">{blocked} hallucination blocks</span>
            {rejected.size>0 && <span className="tag tag-amber">{rejected.size} rejected</span>}
          </div>

          {/* Bullet cards */}
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            {bullets.map(b => {
              const isBlocked  = b.validation_status==='REJECTED_UNSUPPORTED';
              const isApproved = approved.has(b.claim_id);
              const isRejected = rejected.has(b.claim_id);

              return (
                <div key={b.claim_id} style={{
                  background:'rgba(255,255,255,0.05)',
                  backdropFilter:'blur(20px)',
                  border:`1px solid ${isBlocked?'rgba(239,68,68,0.35)':isApproved?'rgba(34,197,94,0.4)':isRejected?'rgba(255,255,255,0.08)':'rgba(255,255,255,0.12)'}`,
                  borderRadius:18,
                  padding:'22px 24px',
                  opacity: isRejected ? 0.5 : 1,
                  transition:'all 0.2s',
                  boxShadow:'inset 0 1px 0 rgba(255,255,255,0.12)',
                }}>
                  {/* Header */}
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:18 }}>
                    <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                      {isBlocked ? <span className="tag tag-red">🛡 BLOCKED · Hallucination</span> : <span className="tag tag-purple">PROPOSED</span>}
                      <span style={{ fontSize:10, color:'rgba(255,255,255,0.2)', fontFamily:'monospace' }}>{b.claim_id}</span>
                    </div>
                    {!isBlocked && (
                      <div style={{ display:'flex', gap:8 }}>
                        <button className={`btn btn-danger`} style={{ padding:'6px 16px', fontSize:12 }} onClick={() => toggle(b.claim_id,'r')}>
                          {isRejected ? '✓ Rejected' : 'Reject'}
                        </button>
                        <button className="btn btn-success" style={{ padding:'6px 16px', fontSize:12 }} onClick={() => toggle(b.claim_id,'a')}>
                          {isApproved ? '✓ Approved' : 'Approve'}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Diff */}
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                    <div>
                      <div style={{ fontSize:10, textTransform:'uppercase', letterSpacing:'0.08em', color:'rgba(255,255,255,0.25)', marginBottom:6, fontWeight:600 }}>Original</div>
                      <div className="diff-old">"{b.original_text}"</div>
                    </div>
                    <div>
                      <div style={{ fontSize:10, textTransform:'uppercase', letterSpacing:'0.08em', color:'rgba(255,255,255,0.25)', marginBottom:6, fontWeight:600 }}>
                        {isBlocked ? 'Blocked (adds unverified skills)' : 'AI Optimized'}
                      </div>
                      <div className={isBlocked ? 'diff-old' : 'diff-new'} style={{ textDecoration: isBlocked?'line-through':'none' }}>
                        "{b.optimized_text}"
                      </div>
                    </div>
                  </div>

                  {/* Reason */}
                  <div style={{ fontSize:11, color:'rgba(255,255,255,0.28)', marginTop:12, fontStyle:'italic' }}>Reason: {b.reason}</div>

                  {/* Blocked detail */}
                  {isBlocked && b.unverified_techs?.length && (
                    <div style={{ marginTop:10, display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
                      <span style={{ fontSize:11, color:'#fca5a5' }}>Introduced without evidence:</span>
                      {b.unverified_techs.map(t => <span key={t} className="tag tag-red">{t}</span>)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
