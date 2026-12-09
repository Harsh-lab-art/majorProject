import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getCase, openReportPdf, fetchClipBlob, saveBlob } from '../api.js';
import StatusBadge from '../components/StatusBadge.jsx';
import HashDisplay from '../components/HashDisplay.jsx';
import ClipTable from '../components/ClipTable.jsx';
import { ArrowLeft, FileText, Cpu, Film, X, AlertCircle, Shield, Clock, HardDrive, CheckCircle } from 'lucide-react';
import { listContainerVariants, listItemVariants, cardVariants } from '../motion/variants.js';

export default function CaseDetail() {
  const { id } = useParams();
  const [c, setC]             = useState(null);
  const [error, setError]     = useState('');
  const [playing, setPlaying] = useState(null);

  useEffect(() => {
    let alive = true; let timer;
    const load = () => getCase(id).then(d => {
      if (!alive) return; setC(d);
      if (d.status === 'Processing') timer = setTimeout(load, 2000);
    }).catch(e => alive && setError(e.message));
    load();
    return () => { alive = false; clearTimeout(timer); };
  }, [id]);

  useEffect(() => () => { if (playing) URL.revokeObjectURL(playing.url); }, [playing]);

  const play = async (clip) => {
    try { if (playing) URL.revokeObjectURL(playing.url); setPlaying({ clipId: clip.clip_id, url: URL.createObjectURL(await fetchClipBlob(id, clip.clip_id, 'mp4')) }); }
    catch (e) { setError(e.message); }
  };
  const download = async (clip, fmt) => {
    try { saveBlob(await fetchClipBlob(id, clip.clip_id, fmt), `${clip.clip_id}.${fmt}`); }
    catch (e) { setError(e.message); }
  };

  if (error) return <div style={{ padding:32 }}><div style={{ display:'flex', alignItems:'center', gap:10, padding:'12px 16px', background:'rgba(220,38,38,0.08)', border:'1px solid rgba(220,38,38,0.2)', borderRadius:10, color:'var(--color-accent-red)', fontSize:13 }}><AlertCircle size={15} style={{ flexShrink:0 }} />{error}</div></div>;
  if (!c) return <div style={{ padding:32, display:'flex', alignItems:'center', gap:10, color:'var(--color-fg-disabled)' }}><div className="neo-dot neo-dot-active" /> Loading case…</div>;

  const clipCount = (c.clips||[]).length;

  return (
    <div style={{ padding:'32px 28px', maxWidth:'var(--content-max-width)', margin:'0 auto' }}>

      {/* Back + title */}
      <motion.div variants={cardVariants} initial="hidden" animate="visible" style={{ marginBottom:24 }}>
        <Link to="/" className="neo-btn-secondary" style={{ display:'inline-flex', alignItems:'center', gap:7, textDecoration:'none', marginBottom:14 }}>
          <ArrowLeft size={14} /> All cases
        </Link>
        <div style={{ display:'flex', alignItems:'center', gap:12, flexWrap:'wrap', justifyContent:'space-between' }}>
          <div>
            <div style={{ display:'flex', alignItems:'center', gap:10 }}>
              <h2 style={{ fontSize:'var(--text-h2)', fontWeight:700, letterSpacing:'-0.5px', color:'var(--color-fg-primary)', margin:0 }}>{c.filename}</h2>
              <StatusBadge status={c.status} />
            </div>
            {c.oem && <p style={{ fontSize:13, color:'var(--color-fg-muted)', marginTop:4 }}><Cpu size={12} style={{ verticalAlign:'middle', marginRight:4 }} />{c.oem}{c.oemConfidence?` · confidence: ${c.oemConfidence}`:''}</p>}
          </div>
          {c.status === 'Report Ready' && (
            <button className="neo-btn-primary neo-pulse" onClick={() => openReportPdf(c._id).catch(e => setError(e.message))} style={{ display:'flex', alignItems:'center', gap:7 }}>
              <FileText size={14} /> Open PDF Report
            </button>
          )}
        </div>
      </motion.div>

      {/* Alerts */}
      {c.status === 'Processing' && (
        <div style={{ display:'flex', alignItems:'center', gap:10, padding:'12px 16px', background:'rgba(59,110,224,0.08)', border:'1px solid rgba(59,110,224,0.2)', borderRadius:10, color:'var(--color-accent-blue)', fontSize:13, marginBottom:20 }}>
          <div className="neo-dot neo-dot-active" style={{ animation:'neoPulse 1.4s infinite', flexShrink:0 }} />
          Engine is detecting, recovering and hashing. This page updates automatically.
        </div>
      )}
      {c.status === 'Failed' && (
        <div style={{ display:'flex', alignItems:'center', gap:10, padding:'12px 16px', background:'rgba(220,38,38,0.08)', border:'1px solid rgba(220,38,38,0.2)', borderRadius:10, color:'var(--color-accent-red)', fontSize:13, marginBottom:20 }}>
          <AlertCircle size={15} style={{ flexShrink:0 }} /> Processing failed: {c.error}
        </div>
      )}

      {/* Stats */}
      <motion.div variants={listContainerVariants} initial="hidden" animate="visible"
        style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))', gap:12, marginBottom:28 }}>
        {[
          { label:'Clips', value: clipCount, icon:<Film size={17}/>, sub:'recovered', color:'var(--color-accent-blue)' },
          { label:'Integrity', value: c.hashSHA256?'Verified':'Pending', icon:<Shield size={17}/>, sub:'image hash', color:'var(--color-accent-green)' },
          { label:'Vendor', value: c.oem||'—', icon:<HardDrive size={17}/>, sub:c.oemConfidence||'unknown', color:'var(--color-fg-primary)' },
          { label:'Submitted', value: c.createdAt?new Date(c.createdAt).toLocaleDateString():'—', icon:<Clock size={17}/>, sub:c.createdAt?new Date(c.createdAt).toLocaleTimeString():'', color:'var(--color-fg-primary)' },
        ].map(s => (
          <motion.div key={s.label} variants={cardVariants} className="neo-card">
            <div style={{ width:34, height:34, display:'flex', alignItems:'center', justifyContent:'center', borderRadius:9, background:'rgba(59,110,224,0.08)', marginBottom:12 }}>
              <span style={{ color:s.color }}>{s.icon}</span>
            </div>
            <div style={{ fontSize:'1.1rem', fontWeight:700, color:'var(--color-fg-primary)', lineHeight:1.1, marginBottom:3 }}>{s.value}</div>
            <div style={{ fontSize:'var(--text-body-sm)', color:'var(--color-fg-muted)', fontWeight:500 }}>{s.label}</div>
            {s.sub && <div style={{ fontSize:11, color:'var(--color-fg-disabled)', marginTop:2 }}>{s.sub}</div>}
          </motion.div>
        ))}
      </motion.div>

      {/* Hashes */}
      {(c.hashMD5||c.hashSHA256) && (
        <motion.div variants={listContainerVariants} initial="hidden" animate="visible" style={{ marginBottom:28 }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14 }}>
            <div style={{ fontSize:'var(--text-body-sm)', fontWeight:600, color:'var(--color-fg-primary)', textTransform:'uppercase', letterSpacing:'var(--tracking-wide)', display:'flex', alignItems:'center', gap:8 }}>
              <CheckCircle size={14} color="var(--color-accent-green)" /> Image Integrity
            </div>
          </div>
          <motion.div variants={listItemVariants}><HashDisplay label="MD5" value={c.hashMD5} /></motion.div>
          <motion.div variants={listItemVariants}><HashDisplay label="SHA-256" value={c.hashSHA256} /></motion.div>
        </motion.div>
      )}

      {/* Clips */}
      <motion.div variants={listContainerVariants} initial="hidden" animate="visible" style={{ marginBottom:24 }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14 }}>
          <div style={{ fontSize:'var(--text-body-sm)', fontWeight:600, color:'var(--color-fg-primary)', textTransform:'uppercase', letterSpacing:'var(--tracking-wide)', display:'flex', alignItems:'center', gap:8 }}>
            <Film size={14} color="var(--color-accent-blue)" /> Recovered Clips ({clipCount})
          </div>
        </div>
        <ClipTable clips={c.clips} onPlay={play} onDownload={download} />
      </motion.div>

      {/* Video player */}
      {playing && (
        <motion.div initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} style={{ background:'#000', border:'1px solid rgba(198,205,216,0.4)', borderRadius:14, overflow:'hidden', marginBottom:20 }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'12px 16px', background:'rgba(255,255,255,0.55)', backdropFilter:'blur(14px)', borderBottom:'1px solid rgba(198,205,216,0.4)' }}>
            <span style={{ fontFamily:'var(--font-mono)', fontSize:12, fontWeight:500, color:'var(--color-fg-muted)' }}>{playing.clipId}</span>
            <button className="neo-btn-secondary" style={{ padding:7, minWidth:'unset', borderRadius:8 }} onClick={() => { URL.revokeObjectURL(playing.url); setPlaying(null); }} title="Close player">
              <X size={14} />
            </button>
          </div>
          <video src={playing.url} controls autoPlay style={{ display:'block', width:'100%', maxHeight:400, background:'#000' }} />
        </motion.div>
      )}
    </div>
  );
}
