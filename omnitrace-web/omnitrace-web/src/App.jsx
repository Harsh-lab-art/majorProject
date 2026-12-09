import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { NavLink, Navigate, Route, Routes, useNavigate, useLocation } from 'react-router-dom';
import {
  Shield, LogOut, PlusCircle, FolderOpen,
  ChevronLeft, ChevronRight, CheckCircle, AlertTriangle,
} from 'lucide-react';
import { getToken, setToken, setUnauthorizedHandler } from './api.js';
import Login from './pages/Login.jsx';
import CaseList from './pages/CaseList.jsx';
import NewCase from './pages/NewCase.jsx';
import CaseDetail from './pages/CaseDetail.jsx';
import { pageVariants } from './motion/variants.js';

const NAV_ITEMS = [
  { to: '/',    label: 'Cases',    icon: <FolderOpen size={16} />, end: true },
  { to: '/new', label: 'New Case', icon: <PlusCircle size={16} /> },
];

function Sidebar({ collapsed, onToggle }) {
  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 68 : 240 }}
      transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
      style={{
        height: '100vh', position: 'sticky', top: 0, flexShrink: 0,
        display: 'flex', flexDirection: 'column',
        background: 'rgba(255,255,255,0.6)',
        backdropFilter: 'blur(14px) saturate(160%)',
        WebkitBackdropFilter: 'blur(14px) saturate(160%)',
        borderRight: '1px solid rgba(255,255,255,0.5)',
        boxShadow: '2px 0 16px rgba(31,41,61,0.06)',
        overflow: 'hidden', zIndex: 200,
      }}
    >
      {/* Logo */}
      <div style={{ height: 'var(--topbar-height)', display: 'flex', alignItems: 'center', padding: collapsed ? '0 18px' : '0 20px', borderBottom: '1px solid rgba(198,205,216,0.4)', flexShrink: 0, gap: 10 }}>
        <div className="neo-subtle" style={{ width:32, height:32, display:'flex', alignItems:'center', justifyContent:'center', borderRadius:10, flexShrink:0 }}>
          <Shield size={15} color="var(--color-accent-blue)" />
        </div>
        {!collapsed && (
          <motion.div initial={{ opacity:0, x:-6 }} animate={{ opacity:1, x:0 }} transition={{ duration:0.16 }}>
            <div style={{ fontSize:13, fontWeight:600, color:'var(--color-fg-primary)', letterSpacing:'-0.01em', lineHeight:1.2 }}>OmniTrace</div>
            <div style={{ fontSize:11, color:'var(--color-fg-disabled)', marginTop:1 }}>DVR Forensic Platform</div>
          </motion.div>
        )}
      </div>

      {/* Nav */}
      <nav style={{ flex:1, padding: collapsed ? '12px 10px' : '10px 12px', overflowY:'auto' }}>
        <ul style={{ listStyle:'none', padding:0, margin:0, display:'flex', flexDirection:'column', gap:2 }}>
          {NAV_ITEMS.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                title={collapsed ? item.label : undefined}
                style={({ isActive }) => ({
                  width: '100%', display: 'flex', alignItems: 'center',
                  gap: 10, padding: '9px 12px', borderRadius: 10,
                  textDecoration: 'none',
                  fontFamily: 'var(--font-sans)', fontSize: 'var(--text-body-sm)',
                  fontWeight: isActive ? 600 : 400,
                  color: isActive ? 'var(--color-fg-primary)' : 'var(--color-fg-muted)',
                  background: isActive ? 'rgba(255,255,255,0.75)' : 'transparent',
                  boxShadow: isActive ? '3px 3px 8px var(--neo-dark),-3px -3px 8px var(--neo-light)' : 'none',
                  transition: 'all 0.15s',
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  whiteSpace: 'nowrap', overflow: 'hidden',
                })}
              >
                {({ isActive }) => (
                  <>
                    <span style={{ color: isActive ? 'var(--color-accent-blue)' : 'inherit', flexShrink:0 }}>{item.icon}</span>
                    {!collapsed && <span style={{ flex:1, textAlign:'left' }}>{item.label}</span>}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Collapse toggle */}
      <div style={{ padding: '12px', borderTop: '1px solid rgba(198,205,216,0.4)' }}>
        <button className="neo-btn-secondary" onClick={onToggle} style={{ width:'100%', padding:8, minWidth:'unset', justifyContent:'center', gap:6 }} title={collapsed ? 'Expand' : 'Collapse'}>
          {collapsed ? <ChevronRight size={15} /> : <><ChevronLeft size={15} /><span>Collapse</span></>}
        </button>
      </div>
    </motion.aside>
  );
}

function TopBar({ authed, onLogout }) {
  const location = useLocation();
  const titles = { '/': 'Cases', '/new': 'New Case' };
  const title = titles[location.pathname] || 'Case Detail';

  return (
    <header style={{ height:'var(--topbar-height)', display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 28px', background:'rgba(255,255,255,0.55)', backdropFilter:'blur(14px) saturate(160%)', WebkitBackdropFilter:'blur(14px) saturate(160%)', borderBottom:'1px solid rgba(255,255,255,0.45)', boxShadow:'0 2px 12px rgba(31,41,61,0.06)', position:'sticky', top:0, zIndex:200, flexShrink:0 }}>
      <div>
        <p className="eyebrow" style={{ marginBottom:2 }}>Forensic Platform</p>
        <h1 style={{ fontSize:'var(--text-h3)', fontWeight:600, color:'var(--color-fg-primary)', margin:0, letterSpacing:'-0.01em', lineHeight:1.2 }}>{title}</h1>
      </div>
      {authed && (
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <div className="glass-badge" style={{ display:'flex', alignItems:'center', gap:6 }}>
            <span className="status-dot success" /> Active
          </div>
          <div className="neo-avatar" title="Analyst"><Shield size={14} color="var(--color-fg-muted)" /></div>
          <button className="neo-btn-secondary" onClick={onLogout} style={{ display:'flex', alignItems:'center', gap:6, padding:'7px 14px' }}>
            <LogOut size={13} /> Log out
          </button>
        </div>
      )}
    </header>
  );
}

function Protected({ authed, children }) {
  return authed ? children : <Navigate to="/login" replace />;
}

export default function App() {
  const [authed, setAuthed] = useState(Boolean(getToken()));
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();

  const onLogin  = (token) => { setToken(token);  setAuthed(true);  navigate('/'); };
  const onLogout = ()      => { setToken(null);   setAuthed(false); navigate('/login'); };

  useEffect(() => {
    setUnauthorizedHandler(() => { setToken(null); setAuthed(false); navigate('/login', { replace: true }); });
  }, [navigate]);

  return (
    <div style={{ display:'flex', minHeight:'100vh', background:'var(--color-bg-primary)', fontFamily:'var(--font-sans)', color:'var(--color-fg-primary)' }}>
      {authed && <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(p => !p)} />}
      <div style={{ flex:1, display:'flex', flexDirection:'column', minWidth:0, overflow:'hidden' }}>
        {authed && <TopBar authed={authed} onLogout={onLogout} />}
        <main style={{ flex:1, overflowY:'auto', background:'var(--color-bg-primary)' }}>
          <AnimatePresence mode="wait">
            <Routes>
              <Route path="/login" element={<Login onLogin={onLogin} />} />
              <Route path="/"       element={<Protected authed={authed}><motion.div key="list" variants={pageVariants} initial="hidden" animate="visible" exit="exit"><CaseList /></motion.div></Protected>} />
              <Route path="/new"    element={<Protected authed={authed}><motion.div key="new" variants={pageVariants} initial="hidden" animate="visible" exit="exit"><NewCase /></motion.div></Protected>} />
              <Route path="/case/:id" element={<Protected authed={authed}><motion.div key="detail" variants={pageVariants} initial="hidden" animate="visible" exit="exit"><CaseDetail /></motion.div></Protected>} />
              <Route path="*"       element={<Navigate to="/" replace />} />
            </Routes>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
