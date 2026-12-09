import React from 'react';

export default function UploadProgressBar({ percent = 0, label = 'Uploading' }) {
  const p = Math.max(0, Math.min(100, Math.round(percent)));
  return (
    <div role="progressbar" aria-valuenow={p} aria-valuemin={0} aria-valuemax={100} style={{ marginBottom: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--color-fg-muted)', fontWeight: 500, marginBottom: 8 }}>
        <span>{label}</span>
        <span style={{ fontFamily: 'var(--font-mono)' }}>{p}%</span>
      </div>
      <div className="neo-progress">
        <div className="neo-progress-fill" style={{ width: `${p}%` }} />
      </div>
    </div>
  );
}
