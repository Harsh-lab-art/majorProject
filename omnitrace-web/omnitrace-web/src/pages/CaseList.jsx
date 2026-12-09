import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { listCases } from '../api.js';
import CaseCard from '../components/CaseCard.jsx';
import CaseFilterBar, { filterCases } from '../components/CaseFilterBar.jsx';
import { FolderSearch, PlusCircle, AlertCircle, Film, Shield, Clock } from 'lucide-react';
import { listContainerVariants, cardVariants } from '../motion/variants.js';

export default function CaseList() {
  const [cases, setCases]   = useState(null);
  const [error, setError]   = useState('');
  const [query, setQuery]   = useState('');
  const [status, setStatus] = useState('All');

  useEffect(() => {
    let alive = true; let timer = null;
    const load = () => {
      listCases()
        .then((d) => { if (!alive) return; setCases(d); if (d.some(c => c.status === 'Processing')) timer = setTimeout(load, 3000); })
        .catch((e) => alive && setError(e.message));
    };
    load();
    return () => { alive = false; if (timer) clearTimeout(timer); };
  }, []);

  if (error) return (
    <div style={{ padding: 32 }}>
      <div style={{ display:'flex', alignItems:'center', gap:10, padding:'12px 16px', background:'rgba(220,38,38,0.08)', border:'1px solid rgba(220,38,38,0.2)', borderRadius:10, color:'var(--color-accent-red)', fontSize:13 }}>
        <AlertCircle size={15} style={{ flexShrink:0 }} /> {error}
      </div>
    </div>
  );

  if (!cases) return (
    <div style={{ padding:32, display:'flex', alignItems:'center', gap:10, color:'var(--color-fg-disabled)' }}>
      <div className="neo-dot neo-dot-active" style={{ animation:'neoPulse 1.4s infinite' }} /> Loading cases…
    </div>
  );

  const shown         = filterCases(cases, { query, status });
  const readyCount    = cases.filter(c => c.status === 'Report Ready').length;
  const procCount     = cases.filter(c => c.status === 'Processing').length;
  const totalClips    = cases.reduce((s,c) => s + (c.clips||[]).length, 0);

  return (
    <div style={{ padding:'32px 28px', maxWidth:'var(--content-max-width)', margin:'0 auto' }}>

      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:28, flexWrap:'wrap', gap:16 }}>
        <div>
          <h2 style={{ fontSize:'var(--text-h2)', fontWeight:700, letterSpacing:'-0.5px', color:'var(--color-fg-primary)', margin:0 }}>Cases</h2>
          <p style={{ fontSize:13, color:'var(--color-fg-muted)', marginTop:4 }}>{cases.length} total · {readyCount} ready{procCount>0?` · ${procCount} processing`:''}</p>
        </div>
        <Link to="/new" className="neo-btn-primary" style={{ display:'inline-flex', alignItems:'center', gap:7, textDecoration:'none' }}>
          <PlusCircle size={15} /> New Case
        </Link>
      </div>

      {/* Stats */}
      {cases.length > 0 && (
        <motion.div variants={listContainerVariants} initial="hidden" animate="visible"
          style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))', gap:12, marginBottom:28 }}>
          {[
            { label:'Total Cases',   value: cases.length,   icon:<FolderSearch size={17}/>, color:'var(--color-accent-blue)' },
            { label:'Report Ready',  value: readyCount,     icon:<Shield size={17}/>,        color:'var(--color-accent-green)' },
            { label:'Processing',    value: procCount,      icon:<Clock size={17}/>,          color:'var(--color-accent-amber)' },
            { label:'Total Clips',   value: totalClips,     icon:<Film size={17}/>,           color:'var(--color-accent-blue)' },
          ].map(s => (
            <motion.div key={s.label} variants={cardVariants} className="neo-card">
              <div style={{ width:34, height:34, display:'flex', alignItems:'center', justifyContent:'center', borderRadius:9, background:'rgba(59,110,224,0.08)', marginBottom:12 }}>
                <span style={{ color:s.color }}>{s.icon}</span>
              </div>
              <div style={{ fontSize:'1.5rem', fontWeight:700, color:'var(--color-fg-primary)', lineHeight:1.1, marginBottom:3 }}>{s.value}</div>
              <div style={{ fontSize:'var(--text-body-sm)', color:'var(--color-fg-muted)', fontWeight:500 }}>{s.label}</div>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Filter */}
      {cases.length > 0 && <CaseFilterBar query={query} status={status} onQuery={setQuery} onStatus={setStatus} />}

      {/* Empty — no cases */}
      {cases.length === 0 && (
        <div style={{ textAlign:'center', padding:'64px 24px', color:'var(--color-fg-disabled)' }}>
          <FolderSearch size={48} style={{ margin:'0 auto 16px', opacity:0.4 }} />
          <div style={{ fontSize:16, fontWeight:600, color:'var(--color-fg-muted)', marginBottom:8 }}>No cases yet</div>
          <div style={{ fontSize:13, marginBottom:20 }}>Upload a DVR disk image to start your first forensic analysis.</div>
          <Link to="/new" className="neo-btn-primary" style={{ display:'inline-flex', alignItems:'center', gap:7, textDecoration:'none' }}>
            <PlusCircle size={14} /> Start new case
          </Link>
        </div>
      )}

      {/* Empty — filtered */}
      {cases.length > 0 && shown.length === 0 && (
        <div style={{ textAlign:'center', padding:'40px 24px', color:'var(--color-fg-disabled)' }}>
          <FolderSearch size={36} style={{ margin:'0 auto 12px', opacity:0.4 }} />
          <div style={{ fontSize:15, fontWeight:600, color:'var(--color-fg-muted)', marginBottom:12 }}>No matches</div>
          <button className="neo-btn-secondary" onClick={() => { setQuery(''); setStatus('All'); }}>Clear filters</button>
        </div>
      )}

      {/* List */}
      <motion.div variants={listContainerVariants} initial="hidden" animate="visible">
        {shown.map(c => <CaseCard key={c._id} c={c} />)}
      </motion.div>
    </div>
  );
}
