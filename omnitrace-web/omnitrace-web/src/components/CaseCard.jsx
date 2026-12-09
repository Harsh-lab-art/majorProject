import React from 'react';
import { Link } from 'react-router-dom';
import { FileVideo, Cpu, Film, Calendar } from 'lucide-react';
import StatusBadge from './StatusBadge.jsx';

export default function CaseCard({ c }) {
  return (
    <Link
      to={`/case/${c._id}`}
      style={{ display: 'block', textDecoration: 'none', marginBottom: 10 }}
    >
      <div
        className="glass-card glass-hover"
        style={{ position: 'relative', overflow: 'hidden', cursor: 'pointer' }}
      >
        {/* Left accent bar */}
        <div style={{
          position: 'absolute', left: 0, top: 0, bottom: 0, width: 3,
          background: 'linear-gradient(to bottom, var(--color-accent-blue), #6366f1)',
          borderRadius: '14px 0 0 14px',
        }} />

        <div style={{ paddingLeft: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
              <FileVideo size={15} color="var(--color-accent-blue)" style={{ flexShrink: 0 }} />
              <span style={{ fontWeight: 600, fontSize: 'var(--text-body)', color: 'var(--color-fg-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {c.filename || 'Untitled image'}
              </span>
            </div>
            <StatusBadge status={c.status} />
          </div>

          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            {c.oem && (
              <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 'var(--text-caption)', color: 'var(--color-fg-muted)' }}>
                <Cpu size={12} /> {c.oem}{c.oemConfidence && ` · ${c.oemConfidence}`}
              </span>
            )}
            <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 'var(--text-caption)', color: 'var(--color-fg-muted)' }}>
              <Film size={12} /> {(c.clips || []).length} clip(s) recovered
            </span>
            {c.createdAt && (
              <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 'var(--text-caption)', color: 'var(--color-fg-disabled)' }}>
                <Calendar size={12} /> {new Date(c.createdAt).toLocaleString()}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
