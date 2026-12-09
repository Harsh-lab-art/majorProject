import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';

export default function HashDisplay({ label, value }) {
  const [copied, setCopied] = useState(false);
  if (!value) return null;

  const copy = async () => {
    try { await navigator.clipboard.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 1800); }
    catch { /* blocked */ }
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', background: 'var(--neo-bg)', boxShadow: 'var(--shadow-neo-subtle)', borderRadius: 'var(--radius-lg)', marginBottom: 8 }}>
      <span style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--color-fg-disabled)', width: 72, flexShrink: 0 }}>
        {label}
      </span>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--color-accent-blue)', wordBreak: 'break-all', flex: 1 }}>
        {value}
      </span>
      <button
        type="button"
        onClick={copy}
        title={copied ? 'Copied!' : 'Copy'}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 4,
          background: 'var(--neo-bg)', boxShadow: copied ? 'var(--shadow-neo-subtle-pressed)' : 'var(--shadow-neo-subtle)',
          border: 'none', borderRadius: 6, padding: '4px 10px',
          fontSize: 11, fontWeight: 500, cursor: 'pointer', flexShrink: 0,
          color: copied ? 'var(--color-accent-green)' : 'var(--color-fg-muted)',
          fontFamily: 'var(--font-sans)', transition: 'all 0.15s',
        }}
      >
        {copied ? <Check size={12} /> : <Copy size={12} />}
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  );
}
