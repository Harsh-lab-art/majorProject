import React from 'react';
import { ShieldCheck } from 'lucide-react';

export const OEM_OPTIONS = ['Hikvision', 'Dahua'];

export function validateOem(value) {
  if (!value) return 'Select the DVR/NVR vendor before submitting.';
  if (!OEM_OPTIONS.includes(value)) return `Unsupported vendor: ${value}`;
  return null;
}

export default function OemDropdown({ value, onChange, error }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
      <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-fg-muted)', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
        DVR / NVR Vendor
      </span>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 4 }}>
        {OEM_OPTIONS.map((o) => (
          <button
            key={o}
            type="button"
            onClick={() => onChange(o)}
            style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '12px 14px',
              background: value === o ? 'rgba(59,110,224,0.08)' : 'var(--neo-bg)',
              border: value === o ? '1.5px solid var(--color-accent-blue)' : '1px solid rgba(198,205,216,0.5)',
              boxShadow: value === o ? 'var(--shadow-neo-subtle-pressed)' : 'var(--shadow-neo-subtle)',
              borderRadius: 'var(--radius-lg)',
              cursor: 'pointer', transition: 'all 0.15s',
              color: value === o ? 'var(--color-fg-primary)' : 'var(--color-fg-muted)',
              fontSize: 'var(--text-body-sm)', fontWeight: 500, fontFamily: 'var(--font-sans)',
            }}
          >
            <ShieldCheck size={15} color={value === o ? 'var(--color-accent-blue)' : 'var(--color-fg-disabled)'} />
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: value === o ? 'var(--color-accent-blue)' : 'rgba(198,205,216,0.6)', flexShrink: 0, boxShadow: value === o ? '0 0 6px rgba(59,110,224,0.4)' : 'none', transition: 'all 0.15s' }} />
            {o}
          </button>
        ))}
      </div>
      {error && <small style={{ color: 'var(--color-accent-red)', fontSize: 12 }}>{error}</small>}
    </div>
  );
}
