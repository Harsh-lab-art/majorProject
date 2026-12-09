import React, { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { acquire } from '../api.js';
import OemDropdown, { validateOem } from '../components/OemDropdown.jsx';
import { validateTz } from '../components/validateTz.js';
import UploadProgressBar from '../components/UploadProgressBar.jsx';
import { ArrowLeft, UploadCloud, HardDrive, AlertCircle, Info } from 'lucide-react';
import { cardVariants } from '../motion/variants.js';

export default function NewCase() {
  const navigate = useNavigate();
  const [file, setFile]       = useState(null);
  const [oem, setOem]         = useState('');
  const [oemError, setOemError] = useState('');
  const [dvrTz, setDvrTz]     = useState('');
  const [error, setError]     = useState('');
  const [percent, setPercent] = useState(0);
  const [phase, setPhase]     = useState('idle');
  const [dragOver, setDragOver] = useState(false);
  const busy = phase !== 'idle';

  async function submit(e) {
    e.preventDefault(); setError('');
    const oemProblem = validateOem(oem); setOemError(oemProblem||'');
    if (oemProblem) return;
    const tzProblem = validateTz(dvrTz); if (tzProblem) return setError(tzProblem);
    if (!file) return setError('Select a raw disk image file first.');
    setPhase('uploading'); setPercent(0);
    try { const c = await acquire({ file, oem, dvrTz: dvrTz.trim(), onProgress: setPercent }); navigate(`/case/${c._id}`); }
    catch (err) { setError(err.message); setPhase('idle'); }
  }

  const handleDrop = (e) => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files[0]; if (f) setFile(f); };

  return (
    <div style={{ padding:'32px 28px', maxWidth:580, margin:'0 auto' }}>
      <motion.div variants={cardVariants} initial="hidden" animate="visible" style={{ marginBottom:24 }}>
        <Link to="/" className="neo-btn-secondary" style={{ display:'inline-flex', alignItems:'center', gap:7, textDecoration:'none', marginBottom:14 }}>
          <ArrowLeft size={14} /> All cases
        </Link>
        <h2 style={{ fontSize:'var(--text-h2)', fontWeight:700, letterSpacing:'-0.5px', color:'var(--color-fg-primary)', margin:0 }}>New Case</h2>
        <p style={{ fontSize:13, color:'var(--color-fg-muted)', marginTop:4 }}>Submit a DVR disk image for forensic analysis</p>
      </motion.div>

      <form onSubmit={submit}>
        {/* OEM */}
        <motion.div variants={cardVariants} initial="hidden" animate="visible" className="glass-card" style={{ marginBottom:16 }}>
          <OemDropdown value={oem} onChange={(v) => { setOem(v); setOemError(''); }} error={oemError} />
        </motion.div>

        {/* Timezone */}
        <motion.div variants={cardVariants} initial="hidden" animate="visible" className="glass-card" style={{ marginBottom:16 }}>
          <div style={{ display:'flex', flexDirection:'column', gap:7 }}>
            <label style={{ fontSize:12, fontWeight:600, color:'var(--color-fg-muted)', textTransform:'uppercase', letterSpacing:'0.6px' }}>DVR Clock Offset from UTC</label>
            <input className="glass-input" value={dvrTz} onChange={e => setDvrTz(e.target.value)} placeholder="+05:30" disabled={busy} />
            <span style={{ fontSize:12, color:'var(--color-fg-disabled)', display:'flex', alignItems:'center', gap:5 }}>
              <Info size={11} /> Optional. Without this, timestamps are shown as uncorrected DVR clock.
            </span>
          </div>
        </motion.div>

        {/* File drop zone */}
        <motion.div variants={cardVariants} initial="hidden" animate="visible" className="glass-card" style={{ marginBottom:20 }}>
          <span style={{ display:'block', fontSize:12, fontWeight:600, color:'var(--color-fg-muted)', textTransform:'uppercase', letterSpacing:'0.6px', marginBottom:10 }}>Raw Disk Image</span>
          <div
            style={{ border:`2px dashed ${dragOver ? 'var(--color-accent-blue)' : 'rgba(198,205,216,0.6)'}`, borderRadius:12, padding:'32px 24px', textAlign:'center', cursor:'pointer', transition:'all 0.2s', background: dragOver ? 'rgba(59,110,224,0.04)' : 'transparent', position:'relative' }}
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
          >
            <input type="file" onChange={e => setFile(e.target.files[0]||null)} disabled={busy} style={{ position:'absolute', inset:0, opacity:0, cursor:'pointer', width:'100%', height:'100%' }} />
            <div style={{ display:'flex', justifyContent:'center', marginBottom:12, color:'var(--color-fg-disabled)' }}>
              {file ? <HardDrive size={36} color="var(--color-accent-blue)" /> : <UploadCloud size={36} />}
            </div>
            {file ? (
              <>
                <div style={{ fontSize:14, fontWeight:600, color:'var(--color-fg-primary)', marginBottom:4 }}>{file.name}</div>
                <div style={{ fontSize:12, color:'var(--color-fg-disabled)' }}>{(file.size/1024/1024).toFixed(1)} MB · click to change</div>
              </>
            ) : (
              <>
                <div style={{ fontSize:14, fontWeight:600, color:'var(--color-fg-muted)', marginBottom:4 }}>Drop disk image here</div>
                <div style={{ fontSize:12, color:'var(--color-fg-disabled)' }}>or click to browse · .img .raw .bin .dd .e01</div>
              </>
            )}
          </div>
        </motion.div>

        {phase === 'uploading' && <UploadProgressBar percent={percent} label="Uploading image" />}

        {error && (
          <div style={{ display:'flex', alignItems:'flex-start', gap:10, padding:'12px 16px', background:'rgba(220,38,38,0.08)', border:'1px solid rgba(220,38,38,0.2)', borderRadius:10, fontSize:13, color:'var(--color-accent-red)', marginBottom:16 }}>
            <AlertCircle size={15} style={{ flexShrink:0 }} /> {error}
          </div>
        )}

        <button className="neo-btn-primary" disabled={busy} style={{ width:'100%', justifyContent:'center', padding:'12px 18px' }}>
          {busy ? 'Uploading & analysing…' : <><UploadCloud size={15} style={{ marginRight:7 }} />Start Analysis</>}
        </button>
      </form>
    </div>
  );
}
