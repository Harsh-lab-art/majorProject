import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { login, register } from '../api.js';

export default function Login({ onLogin }) {
  const [mode, setMode]     = useState('login');
  const [form, setForm]     = useState({ name: '', email: '', password: '' });
  const [error, setError]   = useState('');
  const [busy, setBusy]     = useState(false);
  const [showPw, setShowPw] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault(); setError(''); setBusy(true);
    try { const res = mode === 'login' ? await login(form) : await register(form); onLogin(res.token); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', padding:'40px 24px', background:'var(--color-bg-primary)' }}>
      <motion.div
        initial={{ opacity:0, y:20, scale:0.97 }}
        animate={{ opacity:1, y:0, scale:1 }}
        transition={{ duration:0.3, ease:[0.25,0.46,0.45,0.94] }}
        className="glass-strong"
        style={{ width:'100%', maxWidth:420, padding:40 }}
      >
        {/* Logo */}
        <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:32 }}>
          <div className="neo-subtle" style={{ width:44, height:44, display:'flex', alignItems:'center', justifyContent:'center', borderRadius:11 }}>
            <Shield size={22} color="var(--color-accent-blue)" />
          </div>
          <div>
            <h1 style={{ fontSize:20, fontWeight:800, letterSpacing:'-0.5px', color:'var(--color-fg-primary)', margin:0 }}>OmniTrace</h1>
            <p style={{ fontSize:12, color:'var(--color-fg-disabled)', margin:0 }}>DVR Forensic Analysis Platform</p>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display:'flex', background:'rgba(255,255,255,0.4)', border:'1px solid rgba(255,255,255,0.4)', borderRadius:10, padding:4, marginBottom:28, gap:4 }}>
          {['login','register'].map(m => (
            <button key={m} onClick={() => { setMode(m); setError(''); }}
              style={{ flex:1, background: mode===m ? 'var(--color-accent-blue)' : 'none', border:'none', color: mode===m ? '#fff' : 'var(--color-fg-muted)', fontFamily:'var(--font-sans)', fontSize:13, fontWeight:600, padding:8, borderRadius:6, cursor:'pointer', transition:'all 0.2s', boxShadow: mode===m ? '0 0 12px rgba(59,110,224,0.3)' : 'none' }}>
              {m === 'login' ? 'Sign in' : 'Register'}
            </button>
          ))}
        </div>

        <form onSubmit={submit}>
          {mode === 'register' && (
            <div style={{ display:'flex', flexDirection:'column', gap:7, marginBottom:20 }}>
              <label style={{ fontSize:12, fontWeight:600, color:'var(--color-fg-muted)', textTransform:'uppercase', letterSpacing:'0.6px' }}>Full name</label>
              <input className="glass-input" value={form.name} onChange={set('name')} placeholder="Your name" required autoFocus />
            </div>
          )}
          <div style={{ display:'flex', flexDirection:'column', gap:7, marginBottom:20 }}>
            <label style={{ fontSize:12, fontWeight:600, color:'var(--color-fg-muted)', textTransform:'uppercase', letterSpacing:'0.6px' }}>Email</label>
            <input className="glass-input" type="email" value={form.email} onChange={set('email')} placeholder="you@agency.gov" required autoFocus={mode==='login'} />
          </div>
          <div style={{ display:'flex', flexDirection:'column', gap:7, marginBottom:20 }}>
            <label style={{ fontSize:12, fontWeight:600, color:'var(--color-fg-muted)', textTransform:'uppercase', letterSpacing:'0.6px' }}>Password</label>
            <div style={{ position:'relative' }}>
              <input className="glass-input" type={showPw ? 'text' : 'password'} value={form.password} onChange={set('password')} placeholder="••••••••" style={{ paddingRight:42 }} required />
              <button type="button" onClick={() => setShowPw(!showPw)} style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', color:'var(--color-fg-disabled)', cursor:'pointer', display:'flex', alignItems:'center' }}>
                {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          {error && (
            <div style={{ display:'flex', alignItems:'flex-start', gap:10, padding:'10px 14px', background:'rgba(220,38,38,0.08)', border:'1px solid rgba(220,38,38,0.2)', borderRadius:8, marginBottom:16, fontSize:13, color:'var(--color-accent-red)' }}>
              <AlertCircle size={15} style={{ flexShrink:0, marginTop:1 }} /> {error}
            </div>
          )}

          <button className="neo-btn-primary" disabled={busy} style={{ width:'100%', justifyContent:'center', padding:'12px 18px', marginTop:4 }}>
            {busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <div style={{ textAlign:'center', marginTop:20, fontSize:12, color:'var(--color-fg-disabled)' }}>
          {mode === 'login'
            ? <>No account? <button style={{ background:'none', border:'none', color:'var(--color-accent-blue)', cursor:'pointer', fontFamily:'var(--font-sans)', fontSize:12 }} onClick={() => setMode('register')}>Register</button></>
            : <>Already registered? <button style={{ background:'none', border:'none', color:'var(--color-accent-blue)', cursor:'pointer', fontFamily:'var(--font-sans)', fontSize:12 }} onClick={() => setMode('login')}>Sign in</button></>
          }
        </div>
      </motion.div>
    </div>
  );
}
